"use client";

import { ChevronsLeftRight } from "lucide-react";
import { useState } from "react";

import Sparkline from "@/components/charts/Sparkline";
import RiskBadge from "@/components/ui/RiskBadge";
import { pct } from "@/lib/format";
import type { HeroExample } from "@/lib/landing";

const SLIP_GRADES = ["F", "F", "D", "C"]; // illustrative results-day outcome

// Drag to compare "results day without early warning" with the alert Trajecta raised.
export default function BeforeAfter({ example: e, highThreshold }: { example: HeroExample; highThreshold?: number }) {
  const [pos, setPos] = useState(50);

  return (
    <div className="relative rounded-2xl overflow-hidden h-[470px] border border-line shadow-[0_20px_50px_-20px_rgba(30,48,72,0.35)] select-none">
      {/* AFTER: with Trajecta */}
      <div className="absolute inset-0 p-[22px] bg-gradient-to-br from-[#EEF4F0] to-cream">
        <div className="ml-auto w-[52%] bg-surface border border-line rounded-[14px] p-[18px] shadow-[0_10px_30px_-12px_rgba(30,48,72,0.25)]">
          <div className="flex justify-between items-start gap-2">
            <div>
              <p className="text-[10.5px] tracking-[0.12em] uppercase text-ink-3 font-semibold">
                Week {e.alertWeek} · Alert raised
              </p>
              <p className="font-serif font-bold text-base mt-0.5">{e.courseCode}</p>
            </div>
            <RiskBadge level={e.level} />
          </div>
          <p className="mt-3">
            <span className="font-serif font-extrabold text-4xl leading-none">{pct(e.probability)}</span>
            <span className="text-xs text-risk-high font-semibold ml-2">▲ from {pct(e.firstProbability)} in week 1</span>
          </p>
          <div className="mt-1.5">
            <Sparkline values={e.points.map((p) => p.probability)} threshold={highThreshold} height={76} />
          </div>
          <ul className="mt-2.5 space-y-1 text-[12.5px] text-ink-2">
            {e.reasons.map((r) => (
              <li key={r.feature} className="flex gap-1.5">
                <span className="text-risk-high text-[9px] mt-1">▲</span>
                {r.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 ml-auto w-[52%] flex items-center gap-2 text-[12.5px] bg-green-soft text-green-dark rounded-[10px] px-3 py-2.5 font-medium">
          ✓ Adviser notified · {e.totalWeeks - e.alertWeek} weeks to act
        </div>
        <span className="absolute bottom-3.5 right-3.5 text-[11px] font-bold tracking-[0.12em] uppercase px-2.5 py-1 rounded-md bg-green text-white">
          With Trajecta · Week {e.alertWeek}
        </span>
      </div>

      {/* BEFORE: without early warning (illustration) */}
      <div className="absolute inset-0 p-[22px] bg-[#EFE7DA]" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <div className="mt-4 w-[44%] bg-[#FFFDF8] border border-[#DDD2BF] rounded-md p-4 shadow-[0_6px_18px_rgba(0,0,0,0.08)] -rotate-2">
          <p className="font-serif font-bold text-[15px]">Semester Result Slip</p>
          <p className="text-[11px] text-ink-3 mb-3">End of semester · illustration</p>
          <table className="w-full text-[11.5px]">
            <tbody>
              {e.slipCourses.map((code, i) => (
                <tr key={code} className="border-t border-dashed border-[#E1D7C6]">
                  <td className="py-1.5">{code}</td>
                  <td className={`py-1.5 text-right font-bold ${SLIP_GRADES[i] === "F" ? "text-risk-high" : ""}`}>
                    {SLIP_GRADES[i]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 w-[44%] font-serif italic text-[19px] leading-snug text-[#5B4A33]">
          “Nobody noticed until results day.”
          <span className="block not-italic font-sans text-xs text-ink-3 mt-1.5">
            Without early warning: found out in week {e.totalWeeks}, too late to help.
          </span>
        </p>
        <span className="absolute bottom-3.5 left-3.5 text-[11px] font-bold tracking-[0.12em] uppercase px-2.5 py-1 rounded-md bg-ink/75 text-white">
          Without · Week {e.totalWeeks}
        </span>
      </div>

      {/* Divider + handle */}
      <div className="absolute top-0 bottom-0 w-0.5 bg-white -translate-x-px pointer-events-none" style={{ left: `${pos}%` }} />
      <div
        className="absolute top-1/2 w-11 h-11 -mt-[22px] -ml-[22px] rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.2)] flex items-center justify-center pointer-events-none text-ink"
        style={{ left: `${pos}%` }}
      >
        <ChevronsLeftRight size={18} />
      </div>
      <input
        type="range"
        min={4}
        max={96}
        value={pos}
        onChange={(ev) => setPos(Number(ev.target.value))}
        aria-label="Compare results day without early warning to the Trajecta alert"
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
}
