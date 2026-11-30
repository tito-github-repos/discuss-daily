import { prisma } from "@/lib/prisma";
import { activateByPayment } from "@/lib/membership";
import { activateSittingByPayment } from "@/lib/appointments";

export type SettledPayment = {
  type: "MEMBERSHIP" | "SITTING";
  userId: number;
  expiryDate: Date | null; // membership payments only
  appointmentId: number | null; // sitting payments only
};

/**
 * One entry point for a confirmed Razorpay payment (verify route and webhook).
 * It looks at what the payment is for and hands it to the right handler,
 * so a sitting payment can never activate a membership.
 */
export async function settlePayment(
  orderId: string,
  paymentId: string,
  amountPaise?: number,
  signature?: string
): Promise<SettledPayment | null> {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: orderId },
    select: { type: true },
  });
  if (!payment) return null;

  if (payment.type === "SITTING") {
    const r = await activateSittingByPayment(orderId, paymentId, amountPaise, signature);
    return r
      ? { type: "SITTING", userId: r.userId, expiryDate: null, appointmentId: r.appointmentId }
      : null;
  }

  const r = await activateByPayment(orderId, paymentId, amountPaise, signature);
  return r
    ? { type: "MEMBERSHIP", userId: r.userId, expiryDate: r.expiryDate, appointmentId: null }
    : null;
}