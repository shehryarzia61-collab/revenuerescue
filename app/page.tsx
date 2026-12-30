import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: 49,
    tagline: "For solo operators getting organized",
    perks: [
      "Unlimited leads",
      "Daily follow-up reminders",
      "Basic job value tracking",
      "1 user seat",
    ],
    featured: false,
  },
  {
    name: "Growth",
    badge: "Most Popular",
    price: 149,
    tagline: "For busy crews turning quotes into booked jobs",
    perks: [
      "Everything in Starter",
      "Lead source & win-rate insights",
      "Priority follow-up alerts",
      "Up to 3 team seats",
    ],
    featured: true,
  },
  {
    name: "Pro",
    price: 299,
    tagline: "For multi-truck businesses scaling revenue",
    perks: [
      "Everything in Growth",
      "Unlimited team seats",
      "Full revenue & lost-lead reports",
      "Priority 1-on-1 onboarding",
    ],
    featured: false,
  },
];

const faqs = [
  {
    q: "Can I cancel?",
    a: "Yes, at any time from Manage billing.",
  },
  {
    q: "Does it answer calls?",
    a: "No. You record missed calls and follow up from your dashboard.",
  },
  {
    q: "Do I need a credit card to start?",
    a: "No. You can start free with 10 leads and only upgrade when you are ready.",
  },
  {
    q: "What businesses is this built for?",
    a: "Home-service businesses like plumbers, electricians, HVAC crews, cleaners, and roofers who lose jobs to missed calls or forgotten follow-ups.",
  },
  {
    q: "Can my team use it together?",
    a: "Yes. Starter includes 1 seat, Growth includes up to 3 team seats, and Pro includes unlimited team seats.",
  },
  {
    q: "Can I upgrade or switch plans later?",
    a: "Yes, you can change your plan anytime directly from Manage billing as your business grows.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="text-xl font-bold tracking-tight">
            RevenueRescue <span className="text-blue-600">AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Log in
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
          Built for home-service businesses
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Stop losing customers to missed calls.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
          RevenueRescue AI helps home-service businesses capture enquiries,
          follow up with potential customers and convert more opportunities into
          booked jobs.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/login"
            className="rounded-xl bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-md hover:bg-blue-700"
          >
            Start free with 10 leads
          </Link>
          <a
            href="#pricing"
            className="rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            View pricing
          </a>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">
            How it works
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
              <div className="text-sm font-bold text-blue-600">STEP 01</div>
              <h3 className="mt-2 text-xl font-bold">Log the lead</h3>
              <p className="mt-2 text-slate-600">
                Save every missed call or enquiry with its source.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
              <div className="text-sm font-bold text-blue-600">STEP 02</div>
              <h3 className="mt-2 text-xl font-bold">Follow up</h3>
              <p className="mt-2 text-slate-600">
                Set a date and see who is due today.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
              <div className="text-sm font-bold text-blue-600">STEP 03</div>
              <h3 className="mt-2 text-xl font-bold">Book the job</h3>
              <p className="mt-2 text-slate-600">
                Add the appointment and job value, then track what you won.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">
          Monthly pricing (USD)
        </h2>
        <p className="mt-3 text-center text-slate-600">
          Start free with 10 leads. Cancel anytime from Manage billing.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col justify-between rounded-2xl bg-white p-8 shadow-sm ${
                plan.featured
                  ? "border-2 border-blue-600 ring-1 ring-blue-600/10"
                  : "border border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  {plan.badge && (
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">${plan.price}</span>
                  <span className="text-slate-500">/mo</span>
                </div>
                <p className="mt-3 text-sm font-medium text-slate-600">
                  {plan.tagline}
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <span className="font-bold text-blue-600">✓</span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/login"
                className={`mt-8 block rounded-xl py-3 text-center text-sm font-semibold ${
                  plan.featured
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                }`}
              >
                Get started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-center text-2xl font-bold">Questions</h2>
          <div className="mt-8 space-y-6">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 p-5"
              >
                <h3 className="font-bold">{item.q}</h3>
                <p className="mt-1 text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} RevenueRescue AI. All rights reserved.
      </footer>
    </div>
  );
}
