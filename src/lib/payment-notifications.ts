import { prisma } from "@/lib/prisma";
import {
  sendPaymentConfirmation,
  sendSittingPaymentConfirmation,
  sendAppointmentRequestEmails,
} from "@/lib/email";
import { SCENARIO_LABELS, type ScenarioKey } from "@/lib/scenarios";

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

// Sends the membership payment confirmation email to the member.
// Never throws: email problems must not affect payment handling.
export async function notifyPaymentSuccess(orderId: string) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
      include: { user: { include: { membership: true } } },
    });

    if (
      !payment ||
      payment.type !== "MEMBERSHIP" ||
      payment.status !== "PAID" ||
      !payment.paidAt ||
      !payment.razorpayPaymentId
    ) {
      return;
    }

    const validTill = payment.user.membership?.expiryDate;
    if (!validTill) return;

    await sendPaymentConfirmation({
      name: payment.user.name,
      email: payment.user.email,
      amountText: `₹${(payment.amount / 100).toFixed(2)}`,
      paymentId: payment.razorpayPaymentId,
      paidOn: formatDate(payment.paidAt),
      validTill: formatDate(validTill),
    });
  } catch (error) {
    console.error("Payment notification error:", error);
  }
}

// A paid single sitting: the person gets a receipt and the admin gets the request.
// Each email is sent on its own, so one failing never stops the other.
// Never throws: email problems must not affect payment handling.
export async function notifySittingPaid(orderId: string) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
      include: {
        user: true,
        appointment: { include: { consultant: { select: { name: true } } } },
      },
    });

    if (
      !payment ||
      payment.type !== "SITTING" ||
      payment.status !== "PAID" ||
      !payment.razorpayPaymentId ||
      !payment.appointment
    ) {
      console.error(`Sitting email skipped for order ${orderId}: payment or request not found.`);
      return;
    }

    const a = payment.appointment;
    const paidAt = payment.paidAt ?? new Date();
    const amountText = `₹${(payment.amount / 100).toFixed(2)}`;
    const scenarioLabel = SCENARIO_LABELS[a.scenario as ScenarioKey] ?? a.scenario;

    const results = await Promise.allSettled([
      // 1. Receipt for the person who paid
      sendSittingPaymentConfirmation({
        name: payment.user.name,
        email: payment.user.email,
        amountText,
        paymentId: payment.razorpayPaymentId,
        paidOn: formatDate(paidAt),
        specialityName: a.consultant.name,
        scenarioLabel,
      }),
      // 2. The request for the admin
      sendAppointmentRequestEmails({
        requestType: "SITTING",
        specialityName: a.consultant.name,
        scenarioLabel,
        problem: a.problem,
        memberName: payment.user.name,
        memberEmail: payment.user.email,
        memberMobile: `${payment.user.countryCode} ${payment.user.mobile}`,
        sentAt: paidAt,
        paymentId: payment.razorpayPaymentId,
        amountText,
      }),
    ]);

    const labels = ["Payer receipt", "Admin request"];
    results.forEach((r, i) => {
      if (r.status === "rejected") console.error(`${labels[i]} email failed:`, r.reason);
    });
  } catch (error) {
    console.error("Sitting notification error:", error);
  }
}