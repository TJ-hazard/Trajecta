import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { HeroExample } from "@/lib/landing";
import BeforeAfter from "./BeforeAfter";

export default function Hero({ example, highThreshold }: { example: HeroExample | null; highThreshold?: number }) {
  return (
    <section>
      <div className="max-w-[1160px] mx-auto px-6 pt-16 pb-[72px] grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
        <div className="animate-slide-up">
          <span className="inline-flex items-center gap-2 text-xs text-[#8A6A2F] border border-[#E4C98F] bg-[#FBF3E2] px-3 py-1 rounded-full before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-gold">
            Built on 32,593 real course records
          </span>
          <h1 className="font-serif font-extrabold text-[40px] md:text-[54px] leading-[1.08] tracking-tight mt-[18px]">
            Spot struggling students{" "}
            <em className="block text-green font-semibold">weeks before results come out.</em>
          </h1>
          <p className="text-ink-2 text-[17px] mt-[22px] max-w-[480px] leading-relaxed">
            Trajecta predicts each student&apos;s risk of failing or dropping a course from their coursework, attendance
            and online activity, and gives advisers what they need to step in early.
          </p>
          <div className="flex flex-wrap items-center gap-[22px] mt-[30px]">
            <Link href="/demo" className="btn-primary px-5 py-3">
              Try the demo
            </Link>
            <a href="#how-it-works" className="btn-link">
              See how it works <ArrowRight size={15} />
            </a>
          </div>
          <p className="text-[12.5px] text-ink-3 mt-4">No sign-up · 30 sample students · live predictions</p>
        </div>

        {example ? (
          <BeforeAfter example={example} highThreshold={highThreshold} />
        ) : (
          <div className="card p-8 text-center">
            <p className="font-serif font-bold text-xl">See it on real predictions</p>
            <p className="text-ink-2 text-sm mt-2">
              Explore 30 sample students, their risk in each course, and why the model flagged them.
            </p>
            <Link href="/demo" className="btn-primary mt-6">
              Open the demo
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
