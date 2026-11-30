import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { SCENARIO_LABELS } from '@/lib/scenarios';
import { sendAppointmentRequestEmails } from '@/lib/email';
import { toAppointmentRow, validateRequestInput } from '@/lib/appointments';

export const runtime = 'nodejs';

const DUPLICATE_GUARD_MS = 30 * 1000; // stops a double click from sending twice

const consultantSelect = { name: true } as const;

// ---------- My history ----------
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Please login to continue.' }, { status: 401 });
  }

  try {
    const appointments = await prisma.appointment.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { consultant: { select: consultantSelect } },
    });

    return NextResponse.json({ appointments: appointments.map(toAppointmentRow) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Could not load your requests.' }, { status: 500 });
  }
}

// ---------- Send a request (active members only: non-members pay for a sitting) ----------
export async function POST(request: Request) {
  // The member comes from the session, never from the browser
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Please login to continue.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // 1. Validate the input (the same rules as a paid sitting)
  const input = await validateRequestInput(body);
  if (!input.ok) {
    return NextResponse.json({ error: input.error }, { status: input.status });
  }

  const scenarioLabel = SCENARIO_LABELS[input.scenario];

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { membership: true },
    });
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // 2. Only active members send a free request
    const m = user.membership;
    const active = m?.status === 'ACTIVE' && m.expiryDate !== null && m.expiryDate > new Date();
    if (!active) {
      return NextResponse.json(
        { error: 'Join as a member, or pay for a single sitting, to send a request.' },
        { status: 403 }
      );
    }

    // 3. Double-click guard: the same member and speciality within 30 seconds
    const justSent = await prisma.appointment.findFirst({
      where: {
        userId: user.id,
        consultantId: input.consultantId,
        createdAt: { gt: new Date(Date.now() - DUPLICATE_GUARD_MS) },
      },
      select: { id: true },
    });
    if (justSent) {
      return NextResponse.json(
        { error: 'Your request was just sent. Please wait a moment before sending another.' },
        { status: 429 }
      );
    }

    // 4. Save the request
    const appointment = await prisma.appointment.create({
      data: {
        userId: user.id,
        consultantId: input.consultantId,
        scenario: input.scenario,
        problem: input.problem,
        status: 'SUBMITTED',
      },
      include: { consultant: { select: consultantSelect } },
    });

    // 5. Email to the admin, sent after the response;
    // a failed email never undoes or delays the request
    after(async () => {
      try {
        await sendAppointmentRequestEmails({
          requestType: 'MEMBER',
          specialityName: appointment.consultant.name,
          scenarioLabel,
          problem: input.problem,
          memberName: user.name,
          memberEmail: user.email,
          memberMobile: `${user.countryCode} ${user.mobile}`,
          sentAt: appointment.createdAt,
        });
      } catch (err) {
        console.error('Appointment email failed:', err);
      }
    });

    return NextResponse.json({ ok: true, appointment: toAppointmentRow(appointment) });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Could not send your request. Please try again.' },
      { status: 500 }
    );
  }
}