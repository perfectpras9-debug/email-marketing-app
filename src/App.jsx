import React, { useMemo, useState } from "react";
import "./App.css";

/**
 * Email Marketing Idea Recommender (Frontend-only)
 * - Tech: React + Tailwind (optional) – single file component
 * - No backend / DB: stores leads in an in-memory array (lost on refresh)
 * - Features:
 *   • Lead intake form (startup details)
 *   • Lightweight rules engine to recommend email ideas/cadence/CTAs
 *   • Auto-generated sample subject lines + full email templates
 *   • Save leads locally, copy/export results (JSON)
 */

const STARTUP_TYPES = [
  "Salon",
  "Café/Restaurant",
  "Gym/Fitness",
  "E‑commerce",
  "Tutoring/EdTech",
  "SaaS/Software",
  "Clinic/Healthcare",
  "Real Estate",
  "Other",
];

const GOAL_OPTIONS = [
  { key: "acquire", label: "Acquire new customers" },
  { key: "retain", label: "Retain existing customers" },
  { key: "upsell", label: "Upsell / increase order value" },
  { key: "traffic", label: "Drive website/app traffic" },
  { key: "bookings", label: "Increase bookings/appointments" },
];

function prettyMoney(v) {
  if (!v && v !== 0) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

function segmentFromDetails(d) {
  const segments = [];
  if (d.numCustomers >= 1 && d.numCustomers <= 100) segments.push("New/small audience");
  if (d.numCustomers > 100) segments.push("Growing audience");
  if (d.avgTicket && Number(d.avgTicket) >= 100) segments.push("High-ticket buyers");
  if (d.location) segments.push(`${d.location} locals`);
  if (d.goals.includes("retain")) segments.push("Loyalty / repeat buyers");
  if (segments.length === 0) segments.push("General audience");
  return segments;
}

function cadenceForType(type) {
  switch (type) {
    case "Salon":
      return [
        { name: "Monthly Reminder", when: "Every 4 weeks", idea: "Cut/trim reminders with 10% weekday discount" },
        { name: "Seasonal Offer", when: "Start of each season", idea: "Color/keratin promos, bundles" },
        { name: "Birthday Treat", when: "On customer birthday", idea: "Free beard trim or ₹200 off" },
      ];
    case "Café/Restaurant":
      return [
        { name: "Weekly Special", when: "Every Friday", idea: "Chef special + limited-time coupon" },
        { name: "Event Nights", when: "Before live events", idea: "Reservations push for weekends" },
        { name: "Loyalty Update", when: "Monthly", idea: "Points balance + referral free dessert" },
      ];
    case "Gym/Fitness":
      return [
        { name: "Class Schedule", when: "Weekly", idea: "Group class calendar + first-class-free" },
        { name: "Transformation Story", when: "Monthly", idea: "Member spotlight + PT package discount" },
        { name: "Winback", when: "After 30 days inactive", idea: "Come back 7‑day pass" },
      ];
    case "E‑commerce":
      return [
        { name: "New Arrivals", when: "Bi‑weekly", idea: "Curated picks + free shipping threshold" },
        { name: "Abandoned Cart", when: "1–24 hours after cart", idea: "Reminder + small incentive" },
        { name: "VIP Early Access", when: "Before big drops", idea: "Exclusive window for top buyers" },
      ];
    case "Tutoring/EdTech":
      return [
        { name: "Weekly Tips", when: "Weekly", idea: "Study hacks + sample worksheet" },
        { name: "Batch Enrollment", when: "Before term start", idea: "Early‑bird discounts" },
        { name: "Progress Nudges", when: "Bi‑weekly", idea: "Lesson recap + next milestone" },
      ];
    case "SaaS/Software":
      return [
        { name: "Onboarding", when: "Day 0, 1, 3, 7", idea: "Feature walkthrough + activation checklist" },
        { name: "Product Update", when: "Monthly", idea: "Changelog + short Loom demo" },
        { name: "Renewal/Upgrade", when: "30 days before renewal", idea: "ROI snapshot + upgrade nudge" },
      ];
    case "Clinic/Healthcare":
      return [
        { name: "Checkup Reminder", when: "Quarterly", idea: "Preventive care + booking link" },
        { name: "Health Tips", when: "Monthly", idea: "Seasonal wellness advice" },
        { name: "Vaccination Drive", when: "As scheduled", idea: "Community call‑outs" },
      ];
    case "Real Estate":
      return [
        { name: "New Listings", when: "Weekly", idea: "Area‑filtered properties + viewing slots" },
        { name: "Market Update", when: "Monthly", idea: "Local price trends + guides" },
        { name: "Open House", when: "72h before event", idea: "Invite + RSVP" },
      ];
    default:
      return [
        { name: "Welcome Series", when: "Day 0, 2, 7", idea: "Brand story + value + CTA" },
        { name: "Newsletter", when: "Monthly", idea: "Updates, offers, testimonials" },
        { name: "Promo Burst", when: "Seasonal", idea: "Limited‑time discount" },
      ];
  }
}

function subjectsForType(type, brand) {
  const b = brand || "your brand";
  switch (type) {
    case "Salon":
      return [
        `Time for a trim? ${b} has a weekday treat ✂️`,
        `Fresh look, less wait — book this week`,
        `Color season is here — launch offer inside`,
      ];
    case "Café/Restaurant":
      return [
        `${b} Friday special is live — reserve now`,
        `Limited menu drop 🍽️ + a small surprise`,
        `Brunch plans? We've saved a table for you`,
      ];
    case "Gym/Fitness":
      return [
        `This week’s classes at ${b} 💪`,
        `Your 7‑day pass is ready`,
        `Member story: real results in 8 weeks`,
      ];
    case "E‑commerce":
      return [
        `New arrivals picked for you ✨`,
        `Still thinking it over? Your cart misses you`,
        `VIP early access starts now`,
      ];
    case "Tutoring/EdTech":
      return [
        `Ace your next test with these tips`,
        `Admissions open — early bird closes soon`,
        `Your weekly study plan is here`,
      ];
    case "SaaS/Software":
      return [
        `Activate key features in 5 minutes`,
        `What’s new this month at ${b}`,
        `Your ROI snapshot + pro tips`,
      ];
    case "Clinic/Healthcare":
      return [
        `Friendly reminder: time for a checkup`,
        `Seasonal wellness tips from ${b}`,
        `Community vaccination drive — slots open`,
      ];
    case "Real Estate":
      return [
        `New listings you’ll love in your area`,
        `Market update: prices & trends`,
        `Open house invites for the weekend`,
      ];
    default:
      return [
        `Welcome to ${b} — here’s what’s next`,
        `Quick update + a thank you gift`,
        `A little something for you inside`,
      ];
  }
}

function buildTemplate(details, subject, idea) {
  const { founderName, businessName, startupType, location, avgTicket } = details;
  return `Subject: ${subject}\n\nHi {{first_name}},\n\nI’m ${founderName} from ${businessName}${location ? ` in ${location}` : ""}. ${idea}.\n\nWhy it matters:\n• Personalized service tailored to you\n• Clear pricing${avgTicket ? ` (typical spend ~${prettyMoney(avgTicket)})` : ""}\n• Easy booking in under a minute\n\nYour perk this week:\n• ${startupType === "Salon" ? "10% off weekday slots" : startupType === "Café/Restaurant" ? "Free dessert with 2 mains" : "Subscriber‑only offer"}\n\nReady when you are → {{CTA_LINK}}\n\nBest,\n${founderName}\n${businessName}`;
}

function generateIdeas(details) {
  const cadence = cadenceForType(details.startupType);
  const segments = segmentFromDetails(details);
  const subjects = subjectsForType(details.startupType, details.businessName);

  const templates = subjects.map((s, i) => ({
    subject: s,
    template: buildTemplate(details, s, cadence[i % cadence.length]?.idea || "A special update just for you"),
  }));

  const ctas = [
    details.startupType === "Salon" || details.startupType === "Clinic/Healthcare"
      ? "Book appointment"
      : details.startupType === "E‑commerce"
      ? "Shop now"
      : details.startupType === "Gym/Fitness"
      ? "Claim 7‑day pass"
      : details.startupType === "SaaS/Software"
      ? "Start free trial"
      : "Learn more",
    "Refer a friend",
    "WhatsApp us",
  ];

  return { cadence, segments, subjects, templates, ctas };
}

export default function EmailMarketingAdvisor() {
  const [lead, setLead] = useState({
    founderName: "",
    businessName: "",
    email: "",
    phone: "",
    startupType: STARTUP_TYPES[0],
    numCustomers: 50,
    location: "",
    avgTicket: "",
    goals: ["acquire", "retain"],
  });

  const [savedLeads, setSavedLeads] = useState([]);
  const [generated, setGenerated] = useState(null);
  const [copied, setCopied] = useState(false);

  const formatted = useMemo(() => (generated ? JSON.stringify(generated, null, 2) : ""), [generated]);

  function handleChange(e) {
    const { name, value } = e.target;
    setLead((s) => ({ ...s, [name]: name === "numCustomers" ? Number(value || 0) : value }));
  }

  function toggleGoal(key) {
    setLead((s) => {
      const exists = s.goals.includes(key);
      return { ...s, goals: exists ? s.goals.filter((g) => g !== key) : [...s.goals, key] };
    });
  }

  function handleGenerate(e) {
    e?.preventDefault?.();
    const ideas = generateIdeas(lead);
    setGenerated({ lead, ideas, createdAt: new Date().toISOString() });
  }

  function saveLead() {
    setSavedLeads((arr) => [{ ...lead, savedAt: new Date().toISOString() }, ...arr]);
  }

  async function copyJSON() {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.error(e);
      alert("Copy failed. Select and copy manually.");
    }
  }

  function downloadJSON() {
    const blob = new Blob([formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lead.businessName || "email-ideas"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        <header className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Email Marketing Idea Recommender</h1>
          <p className="text-gray-600 mt-2">Fill startup details → get tailored email cadence, subjects, and templates. (No backend; data stays in this tab.)</p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {/* FORM */}
          <section className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-xl font-semibold mb-4">Startup Details</h2>
            <form className="space-y-4" onSubmit={handleGenerate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Founder name</label>
                  <input name="founderName" value={lead.founderName} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" placeholder="Your name" required />
                </div>
                <div>
                  <label className="block text-sm mb-1">Business name</label>
                  <input name="businessName" value={lead.businessName} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" placeholder="Brand / Startup" required />
                </div>
                <div>
                  <label className="block text-sm mb-1">Email</label>
                  <input type="email" name="email" value={lead.email} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" placeholder="name@example.com" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Phone</label>
                  <input name="phone" value={lead.phone} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" placeholder="WhatsApp / mobile" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Startup type</label>
                  <select name="startupType" value={lead.startupType} onChange={handleChange} className="w-full rounded-xl border px-3 py-2">
                    {STARTUP_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1"># Customers (approx)</label>
                  <input type="number" name="numCustomers" value={lead.numCustomers} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" min={0} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Location</label>
                  <input name="location" value={lead.location} onChange={handleChange} className="w-full rounded-xl border px-3 py-2" placeholder="City / Area" />
                </div>
                
              </div>

              <div>
                <label className="block text-sm mb-2">Goals</label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      type="button"
                      key={g.key}
                      onClick={() => toggleGoal(g.key)}
                      className={`px-3 py-1 rounded-full border ${lead.goals.includes(g.key) ? "bg-gray-900 text-white" : "bg-white"}`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-gray-900 text-white">Generate ideas</button>
                <button type="button" onClick={saveLead} className="px-4 py-2 rounded-xl border">Save lead (local)</button>
                <button type="button" onClick={() => setLead({
                  founderName: "",
                  businessName: "",
                  email: "",
                  phone: "",
                  startupType: STARTUP_TYPES[0],
                  numCustomers: 50,
                  location: "",
                  avgTicket: "",
                  goals: ["acquire", "retain"],
                })} className="px-4 py-2 rounded-xl border">Reset</button>
              </div>
            </form>
          </section>

          {/* OUTPUT */}
          <section className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-xl font-semibold mb-4">Recommendations</h2>
            {!generated ? (
              <p className="text-gray-500">Fill the form and click <span className="font-medium">Generate ideas</span> to see suggestions.</p>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Audience Segments</h3>
                  <div className="flex flex-wrap gap-2">
                    {generated.ideas.segments.map((s) => (
                      <span key={s} className="px-3 py-1 rounded-full bg-gray-100 border">{s}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Cadence</h3>
                  <ul className="space-y-2">
                    {generated.ideas.cadence.map((c, idx) => (
                      <li key={idx} className="p-3 rounded-xl border bg-gray-50">
                        <div className="font-medium">{c.name} <span className="text-gray-500">• {c.when}</span></div>
                        <div className="text-gray-700">{c.idea}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Subject Lines</h3>
                  <ul className="list-disc ml-6 space-y-1">
                    {generated.ideas.subjects.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Email Templates</h3>
                  <div className="space-y-3">
                    {generated.ideas.templates.map((t, i) => (
                      <details key={i} className="rounded-xl border bg-gray-50 p-3">
                        <summary className="cursor-pointer font-medium">{t.subject}</summary>
                        <pre className="mt-2 whitespace-pre-wrap text-sm">{t.template}</pre>
                      </details>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Recommended CTAs</h3>
                  <div className="flex flex-wrap gap-2">
                    {generated.ideas.ctas.map((c) => (
                      <span key={c} className="px-3 py-1 rounded-full bg-gray-100 border">{c}</span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={copyJSON} className="px-4 py-2 rounded-xl border">{copied ? "Copied!" : "Copy JSON"}</button>
                  <button onClick={downloadJSON} className="px-4 py-2 rounded-xl border">Download JSON</button>
                </div>

                <details className="rounded-xl border p-3">
                  <summary className="font-semibold cursor-pointer">Debug / Raw Output</summary>
                  <pre className="mt-2 text-xs whitespace-pre-wrap">{formatted}</pre>
                </details>
              </div>
            )}
          </section>
        </div>

        {/* LEADS TABLE */}
        <section className="bg-white rounded-2xl shadow p-5 mt-6">
          <h2 className="text-xl font-semibold mb-4">Saved Leads (local)</h2>
          {savedLeads.length === 0 ? (
            <p className="text-gray-500">No saved leads yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2 pr-4">Business</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Customers</th>
                    <th className="py-2 pr-4">Location</th>
                    <th className="py-2 pr-4">Avg Ticket</th>
                    <th className="py-2 pr-4">Goals</th>
                    <th className="py-2 pr-4">Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {savedLeads.map((l, i) => (
                    <tr key={i} className="border-b last:border-none">
                      <td className="py-2 pr-4 font-medium">{l.businessName}</td>
                      <td className="py-2 pr-4">{l.startupType}</td>
                      <td className="py-2 pr-4">{l.numCustomers}</td>
                      <td className="py-2 pr-4">{l.location || "—"}</td>
                      <td className="py-2 pr-4">{l.avgTicket ? prettyMoney(l.avgTicket) : "—"}</td>
                      <td className="py-2 pr-4">{l.goals.join(", ")}</td>
                      <td className="py-2 pr-4">{new Date(l.savedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="text-xs text-gray-500 mt-6">Made for a digital marketing project demo — browser memory only, refresh clears data.</footer>
      </div>
    </div>
  );
}
