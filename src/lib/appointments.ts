import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { isScenarioKey, type ScenarioKey } from "@/lib/scenarios";
import { notifySittingPaid } from "@/lib/payment-notifications";

export const MAX_REQUESTS_PER_YEAR = 12;
export const MAX_PROBLEM_LENGTH = 2000;

/**
 * Requests the member has sent in the current membership year,
 * counted from the membership start date (a renewal starts a new count).
 */
export function countThisYear(userId: number, membershipStart: Date | null) {
  return prisma.appointment.count({
    where: {
      userId,
      ...(membershipStart ? { createdAt: { gte: membershipStart } } : {}),
    },
  });
}

// One row of the "Your requests" table. Members never see consultant details.
export type AppointmentRowSource = {
  id: number;
  scenario: string;
  problem: string | null;
  status: string;
  paymentId: number | null;
  createdAt: Date;
  consultant: { name: string };
};

export const toAppointmentRow = (a: AppointmentRowSource) => ({
  id: a.id,
  scenario: a.scenario,
  problem: a.problem,
  status: a.status, // SUBMITTED or PENDING_PAYMENT
  type: a.paymentId ? "SITTING" : "MEMBER",
  createdAt: a.createdAt.toISOString(),
  consultant: { name: a.consultant.name },
});

type ValidRequest = {
  ok: true;
  scenario: ScenarioKey;
  consultantId: number;
  problem: string | null;
  speciality: { id: number; name: string; isOther: boolean };
};
type InvalidRequest = { ok: false; error: string; status: number };

/**
 * Checks the request form input. Shared by the member request and the
 * paid sitting, so both follow exactly the same rules.
 */
export async function validateRequestInput(
  body: Record<string, unknown>
): Promise<ValidRequest | InvalidRequest> {
  const scenario = body.scenario;
  if (!isScenarioKey(scenario)) {
    return { ok: false, error: "Please choose a scenario.", status: 422 };
  }

  const consultantId = Number(body.consultantId);
  if (!Number.isInteger(consultantId) || consultantId <= 0) {
    return { ok: false, error: "Please choose the type of help you need.", status: 422 };
  }

  // The problem statement is optional: empty means none
  let problem: string | null = null;
  if (body.problem !== undefined && body.problem !== null) {
    if (typeof body.problem !== "string") {
      return { ok: false, error: "Invalid problem statement.", status: 422 };
    }
    const text = body.problem.replace(/\r\n/g, "\n").trim();
    if (text.length > MAX_PROBLEM_LENGTH) {
      return {
        ok: false,
        error: `Problem statement must be at most ${MAX_PROBLEM_LENGTH} characters.`,
        status: 422,
      };
    }
    problem = text || null;
  }

  // The chosen speciality must exist and be active
  const speciality = await prisma.consultant.findFirst({
    where: { id: consultantId, active: true },
    select: { id: true, name: true, isOther: true },
  });
  if (!speciality) {
    return { ok: false, error: "Please choose the type of help from the list.", status: 400 };
  }

  // "Others - Mention" needs a description, or the admin cannot tell what is needed
  if (speciality.isOther && !problem) {
    return {
      ok: false,
      error: 'Please describe what you need, since you chose "Others".',
      status: 422,
    };
  }

  return { ok: true, scenario, consultantId: speciality.id, problem, speciality };
}

/**
 * Marks a SITTING payment as PAID and releases the request to the admin.
 * Safe to call more than once for the same payment (verify route + webhook).
 * The admin email is sent only by the call that does the change.
 */
export async function activateSittingByPayment(
  orderId: string,
  paymentId: string,
  amountPaise?: number,
  signature?: string
) {
  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: orderId },
      include: { appointment: { select: { id: true } } },
    });
    if (!payment || payment.type !== "SITTING") return null;
    if (amountPaise !== undefined && amountPaise !== payment.amount) return null;

    const appointmentId = payment.appointment?.id ?? null;

    // Already processed
    if (payment.status === "PAID") {
      return { userId: payment.userId, appointmentId, activated: false };
    }

    // Claim the payment: only one caller can flip it to PAID
    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: "PAID" } },
      data: {
        status: "PAID",
        razorpayPaymentId: paymentId,
        razorpaySignature: signature ?? null,
        paidAt: new Date(),
      },
    });
    if (claimed.count === 0) {
      return { userId: payment.userId, appointmentId, activated: false };
    }

    if (appointmentId !== null) {
      await tx.appointment.update({
        where: { id: appointmentId },
        data: { status: "SUBMITTED" },
      });
    } else {
      console.error(`Paid sitting ${orderId} has no request attached: check Razorpay.`);
    }

    return { userId: payment.userId, appointmentId, activated: true };
  });

  if (!result) return null;

  // After the response, so the payment is never delayed by the email
  if (result.activated) {
    after(() => notifySittingPaid(orderId));
  }

  return { userId: result.userId, appointmentId: result.appointmentId };
}