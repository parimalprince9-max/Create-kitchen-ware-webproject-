"use client";

import { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { PLAN_LIST, type PlanId } from "@/lib/plans";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PricingCards({
  isLoggedIn,
  userEmail,
}: {
  isLoggedIn: boolean;
  userEmail?: string;
}) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleBuy(planId: PlanId) {
    if (!isLoggedIn) {
      router.push(`/login?next=/pricing`);
      return;
    }
    setMessage(null);
    setLoadingPlan(planId);
    try {
      // 1. Create order server-side (amount comes from server plan map).
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(order.error ?? "Could not start checkout");
      }

      // 2. Open Razorpay Checkout.
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ScriptKit",
        description: `${planId} credit pack`,
        order_id: order.orderId,
        prefill: { email: userEmail ?? "" },
        theme: { color: "#dc2626" },
        handler: async (response: any) => {
          // 3. Verify signature server-side and add credits.
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId,
            }),
          });
          const verify = await verifyRes.json();
          if (verifyRes.ok && verify.ok) {
            setMessage({
              type: "ok",
              text: `🎉 Payment successful! ${
                verify.creditsAdded ?? ""
              } credits added. New balance: ${verify.credits}.`,
            });
            router.refresh();
          } else {
            setMessage({
              type: "err",
              text: verify.error ?? "Payment verification failed. Contact support.",
            });
          }
        },
        modal: {
          ondismiss: () => setLoadingPlan(null),
        },
      });
      rzp.on("payment.failed", (resp: any) => {
        setMessage({ type: "err", text: resp?.error?.description ?? "Payment failed." });
      });
      rzp.open();
    } catch (err: any) {
      setMessage({ type: "err", text: err?.message ?? "Something went wrong." });
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      {message && (
        <div
          className={`mx-auto mb-6 max-w-2xl rounded-xl border p-4 text-sm ${
            message.type === "ok"
              ? "border-green-800 bg-green-950/40 text-green-300"
              : "border-red-800 bg-red-950/40 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {PLAN_LIST.map((plan) => (
          <div
            key={plan.id}
            className={`card flex flex-col ${
              plan.highlight ? "border-brand-600 ring-1 ring-brand-600" : ""
            }`}
          >
            {plan.highlight && (
              <span className="mb-3 w-fit rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
            )}
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="mt-1 text-sm text-neutral-400">{plan.tagline}</p>
            <div className="mt-4 text-4xl font-extrabold">₹{plan.amountInr}</div>
            <p className="mt-1 text-brand-400">{plan.credits} credits</p>
            <p className="mt-1 text-xs text-neutral-500">
              ≈ ₹{(plan.amountInr / plan.credits).toFixed(1)} per script
            </p>
            <button
              onClick={() => handleBuy(plan.id)}
              disabled={loadingPlan !== null}
              className="btn-primary mt-6 w-full"
            >
              {loadingPlan === plan.id
                ? "Opening checkout…"
                : isLoggedIn
                ? `Buy ${plan.credits} credits`
                : "Login to buy"}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-neutral-500">
        One-time payment · Credits never expire · Secure checkout via Razorpay
      </p>
    </>
  );
}
