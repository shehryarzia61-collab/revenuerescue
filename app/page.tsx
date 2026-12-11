const plans = [
  {
    name: "Starter",
    price: 49,
    tagline: "For solo operators getting organized",
    perks: "Unlimited leads • Daily follow-up reminders • Basic job value tracking • 1 user seat",
  },
  {
    name: "Growth — Most Popular",
    price: 149,
    tagline: "For busy crews turning quotes into booked jobs",
    perks: "Everything in Starter • Lead source & win-rate insights • Priority follow-up alerts • Up to 3 team seats",
  },
  {
    name: "Pro",
    price: 299,
    tagline: "For multi-truck businesses scaling revenue",
    perks: "Everything in Growth • Unlimited team seats • Full revenue & lost-lead reports • Priority 1-on-1 onboarding",
  },
];

export default function Home() {
  return (<>
    <h1>Stop losing customers to missed calls.</h1>
    <p>RevenueRescue AI helps home-service businesses capture enquiries, follow up with potential customers and convert more opportunities into booked jobs.</p>
    <a className="btn" href="/login">Start free with 10 leads</a>
    <h2>How it works</h2>
    <div className="grid">
      <div className="box"><b>Log the lead</b><p>Save every missed call or enquiry with its source.</p></div>
      <div className="box"><b>Follow up</b><p>Set a date and see who is due today.</p></div>
      <div className="box"><b>Book the job</b><p>Add the appointment and job value, then track what you won.</p></div>
    </div>
    <h2>Monthly pricing (USD)</h2>
    <div className="grid">
      {plans.map((plan) => (
        <div className="box" key={plan.name}>
          <b>{plan.name}</b>
          <h2>${plan.price}/mo</h2>
          <p><b>{plan.tagline}</b></p>
          <p>{plan.perks}</p>
        </div>
      ))}
    </div>
    <h2>Questions</h2>
    <p><b>Can I cancel?</b> Yes, at any time from Manage billing.</p>
    <p><b>Does it answer calls?</b> No. You record missed calls and follow up from your dashboard.</p>
  </>);
}