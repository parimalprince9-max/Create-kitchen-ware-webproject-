import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan } from "@/lib/plans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Auth
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = body ?? {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment fields" }, { status: 400 });
  }

  const plan = getPlan(planId);
  if (!plan) {
    return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Payments not configured" }, { status: 500 });
  }

  // Verify HMAC SHA256 signature
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const valid =
    expected.length === razorpay_signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

  if (!valid) {
    return NextResponse.json({ error: "Signature verification failed" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Idempotency: payment_id is unique. If it already exists, don't add credits again.
  const { data: existing } = await admin
    .from("payments")
    .select("id, status")
    .eq("razorpay_payment_id", razorpay_payment_id)
    .maybeSingle();

  if (existing) {
    // Already processed — return current balance without double-crediting.
    const { data: profile } = await admin
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .single();
    return NextResponse.json({
      ok: true,
      alreadyProcessed: true,
      credits: profile?.credits ?? null,
    });
  }

  // Insert the payment row first (unique constraint on payment_id guards races).
  const { error: payErr } = await admin.from("payments").insert({
    user_id: user.id,
    razorpay_order_id,
    razorpay_payment_id,
    amount_inr: plan.amountInr,
    credits_added: plan.credits,
    status: "paid",
  });

  if (payErr) {
    // Likely a duplicate from a concurrent request — treat as already processed.
    if ((payErr as any).code === "23505") {
      const { data: profile } = await admin
        .from("profiles")
        .select("credits")
        .eq("id", user.id)
        .single();
      return NextResponse.json({
        ok: true,
        alreadyProcessed: true,
        credits: profile?.credits ?? null,
      });
    }
    console.error("Payment insert error:", payErr);
    return NextResponse.json({ error: "Could not record payment" }, { status: 500 });
  }

  // Atomically add credits and mark the profile as paid.
  const { data: newBalance, error: creditErr } = await admin.rpc("add_credits", {
    p_user_id: user.id,
    p_amount: plan.credits,
  });

  if (creditErr) {
    console.error("Add credits error:", creditErr);
    return NextResponse.json({ error: "Payment recorded but crediting failed. Contact support." }, {
      status: 500,
    });
  }

  await admin.from("profiles").update({ plan: "paid" }).eq("id", user.id);

  return NextResponse.json({
    ok: true,
    creditsAdded: plan.credits,
    credits: newBalance,
  });
}
