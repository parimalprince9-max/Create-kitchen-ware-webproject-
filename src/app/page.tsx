import Link from "next/link";
import { PLAN_LIST } from "@/lib/plans";

const STEPS = [
  {
    n: "1",
    title: "Topic likho",
    body: "Bas apna video topic, language aur type select karo. Gujarati, Hindi, Hinglish ya English — jo bole waisa hi script.",
  },
  {
    n: "2",
    title: "AI script banata hai",
    body: "Retention-optimised script with hooks, timestamps aur pattern interrupts. 30 seconds mein poora upload kit ready.",
  },
  {
    n: "3",
    title: "Copy karo, upload karo",
    body: "Titles, description, tags, thumbnail text — sab copy-ready. Seedha YouTube pe paste karo aur live jao.",
  },
];

const FAQS = [
  {
    q: "ChatGPT free hai, ye kyu?",
    a: "ChatGPT ek blank box hai — aapko perfect prompt likhna aata ho tabhi kaam karta hai. ScriptKit ek trained YouTube scriptwriter hai jo Indian creators ke liye tuned hai: pehle 5 second ka hook, har 30–45 second pe pattern interrupt, open loops, realistic timestamps, aur Hinglish/Gujarati jaise natural tone. Ek hi click mein script + titles + description + tags + thumbnail text — sab structured JSON se ready. Prompt engineering ka jhanjhat nahi.",
  },
  {
    q: "Kaunsi languages support hoti hain?",
    a: "English (natural spoken), Hindi (Devanagari, bolchaal wali), Hinglish (Roman script, jaise YouTubers bolte hain), aur Gujarati (conversational). Har language ka apna tone aur flow.",
  },
  {
    q: "Free mein kitne scripts milte hain?",
    a: "Sign up karte hi 2 free generations milte hain — koi card nahi chahiye. Pasand aaye toh credit pack le lo, ₹199 se shuru.",
  },
  {
    q: "Credits expire hote hain?",
    a: "Nahi. Ek baar khareede credits aapke account mein rehte hain jab tak use na karo. One-time payment, koi monthly subscription nahi.",
  },
  {
    q: "Kya generated script bilkul ready-to-use hai?",
    a: "Haan — timestamps, hooks, CTA, SEO description aur 15 tags sab included. Thoda apna personal touch add karo aur upload kar do.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-extrabold">
            Script<span className="text-brand-500">Kit</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/pricing" className="text-neutral-300 hover:text-white">
              Pricing
            </Link>
            <Link href="/login" className="btn-primary py-2">
              Start free
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:pt-24">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-1.5 text-xs text-neutral-300">
          🎬 Indian YouTubers ke liye banaya gaya
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
          Topic likho → poora YouTube script,{" "}
          <span className="text-brand-500">30 seconds mein</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-300">
          Hooks, timestamped script, titles, description, tags aur thumbnail text — English, Hindi,
          Hinglish ya Gujarati mein. Ek click, poora upload kit ready.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/login" className="btn-primary w-full sm:w-auto">
            2 free scripts try karo →
          </Link>
          <Link href="/pricing" className="btn-ghost w-full sm:w-auto">
            Pricing dekho
          </Link>
        </div>
        <p className="mt-4 text-xs text-neutral-500">Card nahi chahiye • 2 free generations</p>

        {/* Sample output preview */}
        <div className="mx-auto mt-14 max-w-3xl">
          <SampleOutput />
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-neutral-800 bg-neutral-900/30 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">Kaise kaam karta hai</h2>
          <p className="mt-2 text-center text-neutral-400">Teen simple steps</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="card">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-bold text-white">
                  {s.n}
                </div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-neutral-400">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">Simple pricing</h2>
          <p className="mt-2 text-center text-neutral-400">
            Credit khatam? Pack le lo. Koi monthly subscription nahi.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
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
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">₹{plan.amountInr}</span>
                </div>
                <p className="mt-1 text-brand-400">{plan.credits} credits</p>
                <p className="mt-1 text-xs text-neutral-500">
                  ≈ ₹{(plan.amountInr / plan.credits).toFixed(1)} per script
                </p>
                <Link href="/pricing" className="btn-primary mt-6 w-full">
                  Buy {plan.credits} credits
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-neutral-800 bg-neutral-900/30 py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-center text-3xl font-bold">Sawaal-jawaab</h2>
          <div className="mt-10 space-y-4">
            {FAQS.map((f) => (
              <details key={f.q} className="card group">
                <summary className="cursor-pointer list-none text-base font-semibold text-neutral-100 marker:hidden">
                  <span className="flex items-center justify-between">
                    {f.q}
                    <span className="text-brand-500 transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-800 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-neutral-500 sm:flex-row">
          <div>
            <span className="font-extrabold text-neutral-300">
              Script<span className="text-brand-500">Kit</span>
            </span>{" "}
            © {new Date().getFullYear()}
          </div>
          <div className="flex gap-4">
            <Link href="/pricing" className="hover:text-neutral-300">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-neutral-300">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SampleOutput() {
  return (
    <div className="card text-left">
      <div className="mb-3 flex items-center gap-2 text-xs text-neutral-500">
        <span className="h-3 w-3 rounded-full bg-red-500/70" />
        <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
        <span className="h-3 w-3 rounded-full bg-green-500/70" />
        <span className="ml-2">Sample output — Gujarati product review</span>
      </div>
      <div className="space-y-3 text-sm">
        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
          <span className="rounded bg-brand-600/20 px-2 py-0.5 font-mono text-xs text-brand-100">
            0:00
          </span>
          <span className="ml-2 text-xs uppercase text-neutral-500">Hook</span>
          <p className="mt-1 text-neutral-200">
            &ldquo;₹500 no aa mixer 3 mahina thi vaapri rahyo chhu — ane aaje hu tamne saachi vaat
            kahish...&rdquo;
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip">Title: 5 clickable options</span>
          <span className="chip">15 SEO tags</span>
          <span className="chip">Thumbnail text ×3</span>
          <span className="chip">2-para description</span>
        </div>
      </div>
    </div>
  );
}
