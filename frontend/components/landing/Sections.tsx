import {
  ArrowRight,
  BellRing,
  Brain,
  ClipboardCheck,
  Database,
  FlaskConical,
  GraduationCap,
  LineChart,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import Logo from "@/components/ui/Logo";

export function Problem() {
  const signs = [
    { title: "Missed coursework", text: "Assignments and quizzes quietly stop coming in." },
    { title: "Falling attendance", text: "Empty seats in lectures and practicals." },
    { title: "Going quiet online", text: "Fewer logins, no forum posts, materials left unopened." },
  ];
  return (
    <section className="max-w-6xl mx-auto px-4 py-24">
      <div className="max-w-2xl">
        <p className="section-eyebrow mb-4">The problem</p>
        <h2 className="section-title">By the time grades arrive, it&apos;s too late to help.</h2>
        <p className="text-text-secondary mt-5 leading-relaxed">
          Results usually come at the end of the semester. But the warning signs show up much earlier, spread across
          coursework records, attendance registers and the learning platform, where no one person sees them together.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-12">
        {signs.map((s) => (
          <div key={s.title} className="card p-6">
            <p className="font-display font-semibold">{s.title}</p>
            <p className="text-text-secondary text-sm mt-2">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      icon: Database,
      title: "Collect",
      text: "Coursework marks, submissions, attendance and online learning activity, as the semester unfolds.",
    },
    {
      icon: Brain,
      title: "Predict",
      text:
        "A machine-learning model estimates each student's risk of failing or withdrawing from every course, " +
        "updated weekly, with the reasons behind it. Grades, GPA and CGPA are projected on the 5.0 scale.",
    },
    {
      icon: Users,
      title: "Support",
      text:
        "Advisors get prioritised alerts, keep notes and plan interventions. Students see where they stand " +
        "and test what would change their outlook.",
    },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-bg-border bg-bg-secondary/60">
      <div className="max-w-6xl mx-auto px-4 py-24">
        <p className="section-eyebrow mb-4">How it works</p>
        <h2 className="section-title">From scattered signals to timely support.</h2>
        <ol className="grid md:grid-cols-3 gap-6 mt-12">
          {steps.map((s, i) => (
            <li key={s.title} className="relative card p-6">
              <span className="absolute top-5 right-5 font-mono text-text-muted text-sm">0{i + 1}</span>
              <span className="inline-flex p-2.5 rounded-lg bg-accent-blue/15 text-accent-blue">
                <s.icon size={20} />
              </span>
              <p className="font-display font-semibold text-lg mt-4">{s.title}</p>
              <p className="text-text-secondary text-sm mt-2 leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Features() {
  const groups = [
    {
      icon: GraduationCap,
      audience: "For students",
      items: [
        { icon: LineChart, text: "Know where you stand in every course, not just at the end of term" },
        { icon: ClipboardCheck, text: "See exactly what is driving your risk, in plain language" },
        { icon: FlaskConical, text: "Test what-if scenarios: “what if I submit this and score 8/10?”" },
      ],
    },
    {
      icon: Users,
      audience: "For advisors",
      items: [
        { icon: ShieldCheck, text: "A risk overview of all your students, ranked by who needs you most" },
        { icon: BellRing, text: "Prioritised alerts for course risk, low attendance, inactivity and low CGPA" },
        { icon: MessageSquare, text: "Keep notes and track interventions like meetings and tutoring referrals" },
      ],
    },
  ];
  return (
    <section id="features" className="scroll-mt-20 max-w-6xl mx-auto px-4 py-24">
      <p className="section-eyebrow mb-4">Features</p>
      <h2 className="section-title">Built for both sides of the conversation.</h2>
      <div className="grid md:grid-cols-2 gap-6 mt-12">
        {groups.map((g) => (
          <div key={g.audience} className="card p-7">
            <p className="flex items-center gap-2 font-display font-semibold text-lg">
              <g.icon size={20} className="text-accent-blue" /> {g.audience}
            </p>
            <ul className="mt-5 space-y-4">
              {g.items.map((it) => (
                <li key={it.text} className="flex gap-3 text-sm text-text-secondary">
                  <it.icon size={18} className="text-text-muted shrink-0 mt-0.5" />
                  {it.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

const GRADES = [
  { grade: "A", range: "70–100", points: 5 },
  { grade: "B", range: "60–69", points: 4 },
  { grade: "C", range: "50–59", points: 3 },
  { grade: "D", range: "45–49", points: 2 },
  { grade: "E", range: "40–44", points: 1 },
  { grade: "F", range: "0–39", points: 0 },
];

const CLASSES = [
  { name: "First Class", range: "4.50–5.00" },
  { name: "Second Class Upper", range: "3.50–4.49" },
  { name: "Second Class Lower", range: "2.40–3.49" },
  { name: "Third Class", range: "1.50–2.39" },
  { name: "Pass", range: "1.00–1.49" },
];

export function GradingScale() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-24">
      <p className="section-eyebrow mb-4">The 5.0 grading scale</p>
      <h2 className="section-title">Projections in the grades you already use.</h2>
      <p className="text-text-secondary mt-5 max-w-2xl leading-relaxed">
        Each course score combines continuous assessment (30 marks) and the exam (70 marks). Acadex projects the final
        score from a student&apos;s marks so far and shows it as a range, then works out GPA and CGPA from credit
        units.
      </p>
      <div className="grid md:grid-cols-2 gap-6 mt-10">
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-bg-elevated text-text-secondary">
              <tr>
                <th className="text-left font-mono text-xs uppercase tracking-wider px-5 py-3">Grade</th>
                <th className="text-left font-mono text-xs uppercase tracking-wider px-5 py-3">Score</th>
                <th className="text-right font-mono text-xs uppercase tracking-wider px-5 py-3">Points</th>
              </tr>
            </thead>
            <tbody>
              {GRADES.map((g) => (
                <tr key={g.grade} className="border-t border-bg-border">
                  <td className="px-5 py-2.5 font-display font-semibold">{g.grade}</td>
                  <td className="px-5 py-2.5 text-text-secondary">{g.range}</td>
                  <td className="px-5 py-2.5 text-right font-mono">{g.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-bg-elevated text-text-secondary">
              <tr>
                <th className="text-left font-mono text-xs uppercase tracking-wider px-5 py-3">Degree class</th>
                <th className="text-right font-mono text-xs uppercase tracking-wider px-5 py-3">CGPA</th>
              </tr>
            </thead>
            <tbody>
              {CLASSES.map((c) => (
                <tr key={c.name} className="border-t border-bg-border">
                  <td className="px-5 py-2.5">{c.name}</td>
                  <td className="px-5 py-2.5 text-right font-mono text-text-secondary">{c.range}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="max-w-6xl mx-auto px-4 pb-24">
      <div className="card p-10 md:p-14 text-center bg-gradient-to-b from-accent-blue/10 to-transparent border-accent-blue/20">
        <h2 className="section-title">See it in action.</h2>
        <p className="text-text-secondary mt-4 max-w-xl mx-auto">
          Step into the demo as a student or as an advisor. Thirty sample students, week 8 of the semester, with live
          predictions from the model.
        </p>
        <Link href="/demo" className="btn-primary px-7 py-3 mt-8">
          Try the demo <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-bg-border">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row gap-6 md:items-center justify-between text-xs text-text-muted">
        <Logo />
        <p className="max-w-xl leading-relaxed">
          Risk model trained on the{" "}
          <a
            href="https://analyse.kmi.open.ac.uk/open_dataset"
            className="underline hover:text-text-secondary"
            target="_blank"
            rel="noreferrer"
          >
            Open University Learning Analytics Dataset
          </a>{" "}
          (Kuzilek, Hlosta &amp; Zdrahal, 2017), licensed CC BY 4.0. Demo students are synthetic.
        </p>
        <p>© {new Date().getFullYear()} Acadex</p>
      </div>
    </footer>
  );
}
