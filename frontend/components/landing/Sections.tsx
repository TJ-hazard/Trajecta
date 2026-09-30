import { ArrowRight, GraduationCap, Users } from "lucide-react";
import Link from "next/link";

import Logo from "@/components/ui/Logo";
import RiskBadge from "@/components/ui/RiskBadge";
import { cgpa, pct } from "@/lib/format";
import type { HeroExample, Persona } from "@/lib/landing";
import type { ModelInfo } from "@/lib/types";

function Heading({ eyebrow, children, intro, dark = false }: { eyebrow: string; children: React.ReactNode; intro?: string; dark?: boolean }) {
  return (
    <>
      <p className={`eyebrow ${dark ? "!text-green-light" : ""}`}>{eyebrow}</p>
      <h2 className={`section-title mt-3 max-w-[760px] ${dark ? "!text-white" : ""}`}>{children}</h2>
      {intro && <p className={`text-base mt-3.5 max-w-[560px] ${dark ? "text-navy-text" : "text-ink-2"}`}>{intro}</p>}
    </>
  );
}

const Accent = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
  <em className={`accent-italic ${dark ? "!text-green-light" : ""}`}>{children}</em>
);

// ── Model facts (in place of review badges) ──────────────────
export function TrustStrip({ model }: { model: ModelInfo | null }) {
  const o = model?.metrics.overall;
  const facts = [
    { value: "32,593", label: "real course enrolments (OULAD)" },
    ...(o
      ? [
          { value: o.auc.toFixed(2), label: "AUC on students it never saw" },
          { value: pct(o.recall_medium_or_high), label: "of at-risk students caught" },
        ]
      : []),
    { value: "5.0 scale", label: "Nigerian grading built in" },
  ];
  return (
    <section className="border-y border-line bg-sand">
      <div className={`max-w-[1160px] mx-auto px-6 py-[22px] grid grid-cols-2 gap-3.5 ${facts.length === 4 ? "md:grid-cols-4" : "md:grid-cols-2"}`}>
        {facts.map((f) => (
          <div key={f.label} className="bg-surface border border-line rounded-[10px] px-4 py-3 text-center">
            <b className="block font-serif text-xl font-bold">{f.value}</b>
            <span className="text-xs text-ink-2">{f.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Sound familiar? ──────────────────────────────────────────
export function Problem() {
  const quotes = [
    {
      who: "Adviser",
      color: "bg-risk-medium-soft text-risk-medium",
      quote: "“I only found out she was failing after the exam results.”",
      text: "By the time results reach the level adviser, the semester is over. The chance to help came and went weeks earlier.",
    },
    {
      who: "Student",
      color: "bg-green-soft text-green",
      quote: "“I didn't realise how far behind I was until it was too late.”",
      text: "One missed assignment becomes three. Without a clear picture, students can't see the slide until it's already happened.",
    },
    {
      who: "Department",
      color: "bg-[#EEE6F3] text-plum",
      quote: "“The signs were in three different systems. Nobody saw them together.”",
      text: "Marks in one place, attendance in another, the learning platform in a third. The pattern only shows when they're combined.",
    },
  ];
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6">
        <Heading
          eyebrow="Sound familiar?"
          intro="Missed coursework, empty seats, a student gone quiet online. It rarely comes from nowhere. It's just spread across places no one looks at together."
        >
          The warning signs were <Accent>there all along.</Accent>
        </Heading>
        <div className="card grid md:grid-cols-3 mt-11">
          {quotes.map((q, i) => (
            <div key={q.who} className={`p-7 ${i < 2 ? "border-b md:border-b-0 md:border-r border-line" : ""}`}>
              <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] uppercase text-ink-3">
                <span className={`w-[26px] h-[26px] rounded-full flex items-center justify-center text-[13px] ${q.color}`}>●</span>
                {q.who}
              </p>
              <h3 className="font-serif font-bold text-[19px] leading-snug mt-4 mb-2.5">{q.quote}</h3>
              <p className="text-ink-2 text-sm">{q.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── How it works (navy) ──────────────────────────────────────
export function HowItWorks() {
  const blocks = [
    { tag: "Collect", title: "Every signal in one place", text: "Coursework marks, submission dates, attendance and online learning activity, updated as the semester unfolds." },
    { tag: "Predict", title: "Risk for every course, every week", text: "A model trained on 32,593 real enrolments estimates each student's chance of failing or withdrawing, course by course." },
    { tag: "Explain", title: "Reasons, not just a number", text: "Every prediction comes with the factors behind it in plain English, like “Submitted 1 of 3 assessments due so far”." },
    { tag: "Support", title: "Alerts that lead to action", text: "Advisers get prioritised alerts, keep notes and plan interventions. Students see where they stand and what would help." },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-16 bg-navy py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6">
        <Heading
          dark
          eyebrow="How it works"
          intro="Trajecta watches the everyday signs of how a semester is going, and turns them into something an adviser can act on."
        >
          From scattered signals to <Accent dark>timely support.</Accent>
        </Heading>
        <div className="grid md:grid-cols-2 mt-11 border border-navy-line rounded-2xl overflow-hidden bg-navy-2">
          {blocks.map((b, i) => (
            <div
              key={b.tag}
              className={`p-[30px] border-navy-line ${i < 2 ? "border-b" : i === 2 ? "border-b md:border-b-0" : ""} ${i % 2 === 0 ? "md:border-r" : ""}`}
            >
              <span className="inline-block text-[10.5px] font-bold tracking-[0.1em] uppercase bg-green-dark text-[#CFE8D8] px-2.5 py-0.5 rounded-[5px]">
                {b.tag}
              </span>
              <h3 className="font-serif font-bold text-[21px] text-white mt-3.5 mb-2">{b.title}</h3>
              <p className="text-navy-text text-sm">{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Built for both sides ─────────────────────────────────────
export function Roles() {
  const roles = [
    {
      icon: GraduationCap,
      kick: "For students",
      color: "border-t-green",
      tint: "bg-green-soft text-green",
      kickColor: "text-green",
      title: "Know where you stand, in every course",
      text: "See your risk in each course and exactly what's driving it, your projected grades and CGPA, and try “what if” changes before it's too late.",
      chips: ["Course risk", "Projected CGPA", "What-If analysis", "Alerts"],
    },
    {
      icon: Users,
      kick: "For advisers",
      color: "border-t-risk-medium",
      tint: "bg-risk-medium-soft text-risk-medium",
      kickColor: "text-risk-medium",
      title: "See who needs you, and why",
      text: "Every student ranked by risk, prioritised alerts, and a full record of notes and interventions, so no one slips through the cracks.",
      chips: ["Risk overview", "Prioritised alerts", "Notes", "Interventions"],
    },
  ];
  return (
    <section id="for-you" className="scroll-mt-16 bg-sand py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6">
        <Heading eyebrow="Built for both sides" intro="Students and advisers see the same predictions, each shaped around what they need to do next.">
          One picture, <Accent>shared by everyone involved.</Accent>
        </Heading>
        <div className="grid md:grid-cols-2 gap-5 mt-11">
          {roles.map((r) => (
            <div key={r.kick} className={`card p-[30px] border-t-4 ${r.color}`}>
              <span className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${r.tint}`}>
                <r.icon size={19} />
              </span>
              <p className={`text-[11px] font-bold tracking-[0.14em] uppercase mt-3.5 ${r.kickColor}`}>{r.kick}</p>
              <h3 className="font-serif font-bold text-[22px] mt-1.5 mb-2.5">{r.title}</h3>
              <p className="text-ink-2 text-sm">{r.text}</p>
              <div className="flex flex-wrap gap-1.5 mt-[18px]">
                {r.chips.map((c) => (
                  <span key={c} className="chip">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── What happens after an alert (navy) ───────────────────────
export function Workflow({ example }: { example: HeroExample | null }) {
  const first = example?.studentName.split(" ")[0] ?? "the student";
  const steps = [
    {
      title: "Alert raised",
      text: "A course crosses into Medium or High risk, attendance drops below 75%, or a student goes quiet for two weeks.",
      ex: example ? `High risk in ${example.courseCode} (${pct(example.probability)}) · week ${example.alertWeek}` : "High risk in CSC 301",
    },
    {
      title: "Review the reasons",
      text: "See exactly what's driving the risk, course by course, alongside marks, attendance and activity.",
      ex: example?.reasons.map((r) => r.text).join(" · ") ?? "Submitted 1 of 3 assessments due so far",
    },
    {
      title: "Reach out and record it",
      text: "Add a note after speaking with the student, so the whole story is in one place.",
      ex: `“Met ${first}; agreed to weekly check-ins”`,
    },
    {
      title: "Plan an intervention",
      text: "Schedule a meeting, refer to tutoring or counselling, or review the course load.",
      ex: `Tutoring referral · ${example?.courseCode ?? "MTH 301"}`,
    },
    {
      title: "Track the effect",
      text: "Watch the weekly risk trend and resolve the alert once the student is back on track.",
      ex: "Alert → acknowledged → resolved",
    },
  ];
  return (
    <section id="workflow" className="scroll-mt-16 bg-navy py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6 grid lg:grid-cols-[1fr_1.1fr] gap-14 items-start">
        <div>
          <p className="eyebrow !text-green-light">What happens after an alert</p>
          <h2 className="section-title !text-white mt-3">
            From warning to <Accent dark>real support.</Accent>
          </h2>
          <p className="text-navy-text mt-3.5">
            An alert on its own changes nothing. Trajecta is built around <b className="text-white">what the adviser does next</b>:
            understanding why a student was flagged, reaching out, and keeping a record of the support that follows.
          </p>
          <p className="text-navy-text mt-3.5">
            Because predictions update every week, advisers can <b className="text-white">see whether the support is working</b>, and
            step in again if it isn&apos;t.
          </p>
          <Link href="/demo" className="btn-primary mt-7">
            Try it as an adviser
          </Link>
        </div>
        <ol className="grid gap-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 bg-navy-2 border border-navy-line rounded-xl px-5 py-[18px]">
              <span className="flex-none w-[34px] h-[34px] rounded-full bg-green-dark text-[#CFE8D8] flex items-center justify-center font-serif font-bold">
                {i + 1}
              </span>
              <div>
                <p className="text-white font-semibold">{s.title}</p>
                <p className="text-navy-text text-[13.5px] mt-0.5">{s.text}</p>
                <span className="inline-block mt-2 text-xs text-[#CFE8D8] bg-[#22364F] rounded-md px-2 py-1">{s.ex}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ── Meet the demo students ───────────────────────────────────
const AVATAR = ["bg-teal", "bg-risk-medium", "bg-risk-high", "bg-plum"];
const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

export function Personas({ personas }: { personas: Persona[] }) {
  if (!personas.length) return null;
  return (
    <section className="bg-sand py-16 md:py-24">
      <div className="max-w-[1160px] mx-auto px-6">
        <Heading
          eyebrow="Meet the demo students"
          intro="Step into the demo as one of them. All 30 sample students are synthetic, with live predictions from the model."
        >
          Four students, <Accent>four different stories.</Accent>
        </Heading>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-11">
          {personas.map((p, i) => (
            <div key={p.id} className="card p-[22px] flex flex-col">
              <div className="flex items-center gap-2.5">
                <span className={`w-[34px] h-[34px] rounded-full text-white flex items-center justify-center text-[13px] font-bold ${AVATAR[i % AVATAR.length]}`}>
                  {initials(p.name)}
                </span>
                <div>
                  <h3 className="font-serif font-bold text-[17px] leading-tight">{p.name}</h3>
                  <p className="text-ink-3 text-xs">{p.level} Level</p>
                </div>
              </div>
              <p className="text-ink-2 text-[13.5px] my-3.5 flex-1">{p.blurb}</p>
              <div className="flex justify-between items-center text-xs text-ink-2 border-t border-line pt-3">
                <span>
                  CGPA <b className="text-ink">{cgpa(p.priorCgpa)}</b>
                </span>
                <RiskBadge level={p.risk} label={p.risk} />
              </div>
              <Link href="/demo" className="mt-3.5 text-[13.5px] font-semibold text-green hover:text-green-dark">
                Open in the demo →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Final call to action ─────────────────────────────────────
export function CallToAction() {
  return (
    <section className="py-16 md:py-24 text-center">
      <div className="max-w-[1160px] mx-auto px-6">
        <p className="eyebrow">See it in action</p>
        <h2 className="section-title mt-3 mx-auto max-w-[760px]">
          Your students deserve support <Accent>before it&apos;s too late.</Accent>
        </h2>
        <p className="text-ink-2 mt-3.5 mx-auto max-w-[560px]">
          Explore the demo as a student or as an adviser. It&apos;s week 8 of the semester, and every prediction is live.
        </p>
        <div className="flex flex-wrap justify-center items-center gap-[22px] mt-7">
          <Link href="/demo" className="btn-primary px-5 py-3">
            Try the demo
          </Link>
          <a href="#model" className="btn-link">
            Read how the model works <ArrowRight size={15} />
          </a>
        </div>
        <p className="text-ink-3 text-[12.5px] mt-3.5">No sign-up · Nothing to install · Reset any time</p>
      </div>
    </section>
  );
}

// ── Footer (navy) ────────────────────────────────────────────
export function Footer() {
  const cols = [
    { title: "Product", links: [["How it works", "#how-it-works"], ["For students", "#for-you"], ["For advisers", "#workflow"]] },
    { title: "Demo", links: [["Student view", "/demo"], ["Adviser view", "/demo"], ["Try the demo", "/demo"]] },
    { title: "Model", links: [["Performance", "#model"], ["Grading scale", "#model"], ["Limitations", "#model"]] },
  ];
  return (
    <footer className="bg-navy text-navy-text">
      <div className="max-w-[1160px] mx-auto px-6 pt-14 pb-10 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr] text-[13.5px]">
        <div>
          <Logo light />
          <p className="mt-3 max-w-[280px]">Early warning and support for university students, on the Nigerian 5.0 grading scale.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-white text-[11px] font-bold tracking-[0.14em] uppercase mb-3">{c.title}</h4>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-navy-line text-xs px-6 py-[18px] text-center">
        Risk model trained on the{" "}
        <a href="https://analyse.kmi.open.ac.uk/open_dataset" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">
          Open University Learning Analytics Dataset
        </a>{" "}
        (Kuzilek, Hlosta &amp; Zdrahal, 2017), CC BY 4.0. Demo students are synthetic. © {new Date().getFullYear()} Trajecta
      </p>
    </footer>
  );
}
