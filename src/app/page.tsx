import Link from "next/link";
import { PLAN_LIST } from "@/lib/plans";

const STEPS = [
  {
    n: "1",
    title: "Enter your topic",
    body: "Just pick your video topic, language and type. English or Hindi — the script sounds the way real creators actually speak.",
  },
  {
    n: "2",
    title: "AI writes the script",
    body: "A retention-optimised script with hooks, timestamps and pattern interrupts. Your full upload kit is ready in about 30 seconds.",
  },
  {
    n: "3",
    title: "Copy and upload",
    body: "Titles, description, tags and thumbnail text — all copy-ready. Paste straight into YouTube and go live.",
  },
];

const FAQS = [
  {
    q: "ChatGPT is free — why use this?",
    a: "ChatGPT is a blank box: it only works well if you already know how to write the perfect prompt. ScriptKit is a trained YouTube scriptwriter tuned for Indian creators — a hook in the first 5 seconds, a pattern interrupt every 30–45 seconds, open loops, realistic timestamps, and a natural tone in English or Hindi. In a single click you get the script + titles + description + tags + thumbnail text, all neatly structured. No prompt engineering needed.",
  },
  {
    q: "Which languages are supported?",
    a: "English (natural spoken English) and Hindi (conversational, everyday Devanagari — not literary). Each language has its own tone and flow.",
  },
  {
    q: "How many scripts do I get for free?",
    a: "You get 2 free generations the moment you sign up — no card required. If you like it, grab a credit pack starting at ₹199.",
  },
  {
    q: "Do credits expire?",
    a: "No. Once you buy credits they stay in your account until you use them. One-time payment, no monthly subscription.",
  },
  {
    q: "Is the generated script ready to use?",
    a: "Yes — timestamps, hooks, CTA, SEO description and 15 tags are all included. Add your own personal touch and upload.",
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
          🎬 Built for Indian YouTubers
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
          Enter a topic → get a full YouTube script in{" "}
          <span className="text-brand-500">30 seconds</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-300">
          Hooks, timestamped script, titles, description, tags and thumbnail text — in English or
          Hindi. One click, and your complete upload kit is ready.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/login" className="btn-primary w-full sm:w-auto">
            Try 2 free scripts →
          </Link>
          <Link href="/pricing" className="btn-ghost w-full sm:w-auto">
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-xs text-neutral-500">No card required • 2 free generations</p>

        {/* Sample output preview */}
        <div className="mx-auto mt-14 max-w-3xl">
          <SampleOutput />
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-neutral-800 bg-neutral-900/30 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">How it works</h2>
          <p className="mt-2 text-center text-neutral-400">Three simple steps</p>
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
            Out of credits? Grab a pack. No monthly subscription.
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
          <h2 className="text-center text-3xl font-bold">Frequently asked questions</h2>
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
        <span className="ml-2">Sample output — product review</span>
      </div>
      <div className="space-y-3 text-sm">
        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
          <span className="rounded bg-brand-600/20 px-2 py-0.5 font-mono text-xs text-brand-100">
            0:00
          </span>
          <span className="ml-2 text-xs uppercase text-neutral-500">Hook</span>
          <p className="mt-1 text-neutral-200">
            &ldquo;I&apos;ve used this ₹500 mixer every day for 3 months — and today I&apos;ll tell
            you the truth no review will...&rdquo;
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
