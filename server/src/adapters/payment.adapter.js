import crypto from 'node:crypto';
import env from '../config/env.js';

export function hasRazorpayConfig() {
  return (
    process.env.NODE_ENV !== 'test' &&
    Boolean(env.razorpayKeyId && env.razorpayKeySecret)
  );
}

export async function createRazorpayOrder({ consultationId, amountInr, receipt }) {
  const amountPaise = Math.round(Number(amountInr) * 100);

  if (hasRazorpayConfig()) {
    try {
      const authHeader = Buffer.from(
        `${env.razorpayKeyId}:${env.razorpayKeySecret}`
      ).toString('base64');

      const res = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: receipt || `km_cons_${String(consultationId).slice(-12)}`,
          notes: { consultationId: String(consultationId) }
        })
      });

      if (res.ok) {
        const order = await res.json();
        return {
          provider: 'razorpay',
          orderId: order.id,
          amountPaise: order.amount,
          currency: order.currency,
          keyId: env.razorpayKeyId
        };
      }
    } catch (err) {
      console.warn('[PaymentAdapter] Razorpay order call failed, using sandbox order:', err.message);
    }
  }

  return {
    provider: 'sandbox',
    orderId: `order_sandbox_${crypto.randomUUID().slice(0, 10)}`,
    amountPaise,
    currency: 'INR',
    keyId: env.razorpayKeyId || ''
  };
}

export function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (!env.razorpayKeySecret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(razorpaySignature), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
