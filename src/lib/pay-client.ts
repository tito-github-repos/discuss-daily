import { loadRazorpay } from '@/lib/razorpay-client';

// What to pay for when it is a single sitting:
// a new request from the form, or a request that is waiting for payment
export type SittingRequest =
  | { appointmentId: number }
  | { scenario: string; consultantId: number; problem: string };

// The request row the server returns, so the page can show it as "Payment pending"
export type SittingAppointment = {
  id: number;
  scenario: string;
  problem: string | null;
  status: string;
  type: string;
  createdAt: string;
  consultant: { name: string };
};

type Options = {
  userId?: number; // omit when logged in: the server uses the session
  sitting?: SittingRequest; // omit for the yearly membership
  onOrderCreated?: (appointment: SittingAppointment) => void; // sitting: the request is saved, payment not yet done
  onSuccess?: (expiryDate: string | null) => void; // membership paid
  onSittingPaid?: (appointmentId: number | null) => void; // sitting paid and the request released
  onFailed: (message: string) => void;
  onDone: () => void; // always called when the flow ends (success, failed or closed)
};

export async function startPayment({
  userId,
  sitting,
  onOrderCreated,
  onSuccess,
  onSittingPaid,
  onFailed,
  onDone,
}: Options) {
  try {
    const loaded = await loadRazorpay();
    if (!loaded) throw new Error('Could not load the payment window. Check your internet and try again.');

    const res = await fetch('/api/payment/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sitting ? { kind: 'SITTING', ...sitting } : userId ? { userId } : {}),
    });
    const order = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(order.error || 'Could not start the payment.');

    if (order.appointment) onOrderCreated?.(order.appointment);

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'Discuss Daily',
      description: sitting ? 'Single sitting' : '1 year membership',
      prefill: { name: order.name, email: order.email, contact: order.mobile },
      theme: { color: '#16a34a' },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const v = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const data = await v.json().catch(() => ({}));
          if (!v.ok) throw new Error(data.error || 'Payment could not be verified.');

          if (data.type === 'SITTING') onSittingPaid?.(data.appointmentId ?? null);
          else onSuccess?.(data.expiryDate ?? null);
        } catch (e) {
          onFailed(
            `${e instanceof Error ? e.message : 'Verification failed.'} If money was deducted, ${
              sitting ? 'your request' : 'your membership'
            } will be completed automatically shortly.`
          );
        } finally {
          onDone();
        }
      },
      modal: { ondismiss: () => onDone() }, // user closed the payment window
    });

    rzp.on('payment.failed', (r) => {
      onFailed(r.error?.description || 'The payment failed. Please try again.');
      onDone();
    });

    rzp.open();
  } catch (e) {
    onFailed(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    onDone();
  }
}