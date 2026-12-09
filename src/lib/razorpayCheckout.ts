"use client";

export type RazorpayOrderInfo = { keyId: string; orderId: string; amount: number; currency: string };
export type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

type RazorpayInstance = { open: () => void };
type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export class PaymentCancelledError extends Error {
  constructor() {
    super("Payment was cancelled");
    this.name = "PaymentCancelledError";
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v2/checkout.js";

/** Loads checkout.js on demand (no reliance on the lazy layout script) and rejects with a clear message on failure. */
function loadRazorpay(timeoutMs = 15000): Promise<RazorpayConstructor> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);

    const fail = () =>
      reject(new Error("Could not load the payment gateway. Disable any ad blocker / check your connection and try again."));
    const timer = setTimeout(fail, timeoutMs);
    const done = () => {
      clearTimeout(timer);
      if (window.Razorpay) resolve(window.Razorpay);
      else fail();
    };

    let script = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    if (script && !window.Razorpay) {
      // A previous attempt (or the layout's lazy tag) may have failed — replace it so we get a fresh load.
      script.remove();
      script = null;
    }
    if (!script) {
      script = document.createElement("script");
      script.src = CHECKOUT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", done);
    script.addEventListener("error", () => {
      clearTimeout(timer);
      fail();
    });
  });
}

/** Opens Razorpay Checkout; resolves with the payment result on success, rejects with
 *  PaymentCancelledError if the customer closes the modal, or an Error describing any other failure. */
export async function openRazorpayCheckout(
  info: RazorpayOrderInfo,
  prefill: { name: string; email: string; contact: string }
): Promise<RazorpayResult> {
  const Razorpay = await loadRazorpay();
  return new Promise((resolve, reject) => {
    try {
      const rzp = new Razorpay({
        key: info.keyId,
        order_id: info.orderId,
        amount: info.amount,
        currency: info.currency,
        name: "Fakire Fashion",
        prefill,
        theme: { color: "#B8860B" },
        handler: (response: RazorpayResult) => resolve(response),
        modal: {
          ondismiss: () => reject(new PaymentCancelledError()),
        },
      });
      rzp.open();
    } catch (err) {
      reject(err instanceof Error ? err : new Error("Could not open the payment window."));
    }
  });
}

export async function verifyRazorpayPayment(result: RazorpayResult) {
  const res = await fetch("/api/payments/razorpay/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      razorpayOrderId: result.razorpay_order_id,
      razorpayPaymentId: result.razorpay_payment_id,
      razorpaySignature: result.razorpay_signature,
    }),
  });
  return res.ok;
}
