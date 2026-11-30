import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import {
  createRazorpayOrder,
  MEMBERSHIP_AMOUNT_PAISE,
  SITTING_AMOUNT_PAISE,
} from '@/lib/razorpay';
import { toAppointmentRow, validateRequestInput } from '@/lib/appointments';

export const runtime = 'nodejs';

const DAY_MS = 24 * 60 * 60 * 1000;
const ORDER_VALID_MS = DAY_MS; // reuse an unpaid order for 24 hours

const SITE_URL = 'https://www.discussdaily.co.in/';

type OrderUser = { id: number; name: string; email: string; mobile: string };

const orderResponse = (user: OrderUser, orderId: string, amount: number) => ({
  keyId: process.env.RAZORPAY_KEY_ID,
  orderId,
  amount,
  currency: 'INR',
  name: user.name,
  email: user.email,
  mobile: user.mobile,
});

// Body: {} or { kind: 'MEMBERSHIP' } pays for the yearly membership.
// { kind: 'SITTING', scenario, consultantId, problem } pays for one sitting (new request).
// { kind: 'SITTING', appointmentId } pays again for a request that is waiting for payment.
export async function POST(request: Request) {
  // Only logged-in users can pay: the user comes from the session, never from the browser
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Please login to continue.' }, { status: 401 });
  }

  // An empty body means a membership payment
  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') body = parsed as Record<string, unknown>;
  } catch {
    // keep the empty body
  }
  const kind = body.kind === 'SITTING' ? 'SITTING' : 'MEMBERSHIP';

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { membership: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // Active until the end of the expiry day; after that the membership counts as expired
    const m = user.membership;
    const active = m?.status === 'ACTIVE' && m.expiryDate !== null && m.expiryDate.getTime() > Date.now();

    // ---------- Single sitting (non-members) ----------
    if (kind === 'SITTING') {
      if (active) {
        return NextResponse.json(
          { error: 'You are a member, so you can send your request without paying.' },
          { status: 409 }
        );
      }

      const include = { consultant: { select: { name: true } }, payment: true } as const;

      // 1. Find or create the request that this payment is for
      let appointment;
      const appointmentId = Number(body.appointmentId);

      if (Number.isInteger(appointmentId) && appointmentId > 0) {
        // Paying again for a request that is waiting for payment
        appointment = await prisma.appointment.findFirst({
          where: { id: appointmentId, userId: user.id, status: 'PENDING_PAYMENT' },
          include,
        });
        if (!appointment) {
          return NextResponse.json(
            { error: 'This request was not found, or it is already paid.' },
            { status: 404 }
          );
        }
      } else {
        const input = await validateRequestInput(body);
        if (!input.ok) {
          return NextResponse.json({ error: input.error }, { status: input.status });
        }

        // Same speciality and scenario still waiting for payment: reuse it, no clutter
        const existing = await prisma.appointment.findFirst({
          where: {
            userId: user.id,
            consultantId: input.consultantId,
            scenario: input.scenario,
            status: 'PENDING_PAYMENT',
          },
          select: { id: true },
        });

        appointment = existing
          ? await prisma.appointment.update({
              where: { id: existing.id },
              data: { problem: input.problem },
              include,
            })
          : await prisma.appointment.create({
              data: {
                userId: user.id,
                consultantId: input.consultantId,
                scenario: input.scenario,
                problem: input.problem,
                status: 'PENDING_PAYMENT',
              },
              include,
            });
      }

      const row = toAppointmentRow({ ...appointment, paymentId: appointment.paymentId ?? 1 });

      // 2. Reuse a recent unpaid order of this request (a failed attempt can be retried on it)
      const pay = appointment.payment;
      const reusable =
        pay &&
        pay.type === 'SITTING' &&
        (pay.status === 'CREATED' || pay.status === 'FAILED') &&
        pay.createdAt.getTime() > Date.now() - ORDER_VALID_MS;
      if (reusable) {
        return NextResponse.json({
          ...orderResponse(user, pay.razorpayOrderId, SITTING_AMOUNT_PAISE),
          kind: 'SITTING',
          appointment: row,
        });
      }

      // 3. New order for this request
      const order = await createRazorpayOrder({
        amount: SITTING_AMOUNT_PAISE, // fixed on the server, never from the client
        receipt: `dd_s_${user.id}_${Date.now()}`,
        notes: {
          userId: String(user.id),
          name: user.name.slice(0, 256),
          email: user.email.slice(0, 256),
          mobile: user.mobile,
          plan: 'Single Sitting',
          type: 'SITTING',
          appointmentId: String(appointment.id),
          site: SITE_URL,
        },
      });

      const payment = await prisma.payment.create({
        data: {
          userId: user.id,
          type: 'SITTING',
          razorpayOrderId: order.id,
          amount: SITTING_AMOUNT_PAISE,
        },
      });
      await prisma.appointment.update({
        where: { id: appointment.id },
        data: { paymentId: payment.id },
      });

      return NextResponse.json({
        ...orderResponse(user, order.id, SITTING_AMOUNT_PAISE),
        kind: 'SITTING',
        appointment: row,
      });
    }

    // ---------- Yearly membership ----------
    if (active) {
      return NextResponse.json({ error: 'Your membership is already active.' }, { status: 409 });
    }

    // Reuse a recent unpaid MEMBERSHIP order (never a sitting order)
    const recent = await prisma.payment.findFirst({
      where: {
        userId: user.id,
        type: 'MEMBERSHIP',
        status: 'CREATED',
        createdAt: { gt: new Date(Date.now() - ORDER_VALID_MS) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      return NextResponse.json({
        ...orderResponse(user, recent.razorpayOrderId, MEMBERSHIP_AMOUNT_PAISE),
        kind: 'MEMBERSHIP',
      });
    }

    // First payment, or a renewal (the membership is expired)
    const type = m?.status === 'ACTIVE' || m?.status === 'EXPIRED' ? 'RENEWAL' : 'NEW';

    const order = await createRazorpayOrder({
      amount: MEMBERSHIP_AMOUNT_PAISE, // fixed on the server, never from the client
      receipt: `dd_${user.id}_${Date.now()}`,
      // Shown in the Razorpay dashboard (max 15 keys, each value a string up to 256 chars)
      notes: {
        userId: String(user.id),
        name: user.name.slice(0, 256),
        email: user.email.slice(0, 256),
        mobile: user.mobile,
        plan: 'Annual Membership',
        type,
        site: SITE_URL,
      },
    });

    await prisma.payment.create({
      data: {
        userId: user.id,
        type: 'MEMBERSHIP',
        razorpayOrderId: order.id,
        amount: MEMBERSHIP_AMOUNT_PAISE,
      },
    });

    return NextResponse.json({
      ...orderResponse(user, order.id, MEMBERSHIP_AMOUNT_PAISE),
      kind: 'MEMBERSHIP',
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Could not start the payment. Please try again.' },
      { status: 500 }
    );
  }
}