"use client";

import { FlaskConical, LogOut, RotateCcw, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { api } from "@/lib/api";
import { useDemo } from "./DemoProvider";

interface Props {
  session?: string; // e.g. "2025/2026"
  semester?: string;
  week?: number;
  totalWeeks?: number;
}

export default function DemoBanner({ session, semester, week, totalWeeks }: Props) {
  const { session: demo, exit } = useDemo();
  const router = useRouter();
  const [resetting, setResetting] = useState(false);

  const reset = async () => {
    setResetting(true);
    try {
      await api.resetDemo();
      window.location.reload();
    } finally {
      setResetting(false);
    }
  };

  const leave = () => {
    exit();
    router.push("/");
  };

  const viewing =
    demo?.role === "student" ? `${demo.name} (student)` : demo?.role === "advisor" ? `${demo.name} (adviser)` : null;

  return (
    <div className="bg-navy text-navy-text text-xs">
      <div className="px-4 md:px-5 py-2 flex flex-wrap items-center gap-x-[18px] gap-y-1">
        <span className="inline-flex items-center gap-1.5 text-green-light font-bold uppercase tracking-[0.12em] text-[11px]">
          <FlaskConical size={13} /> Demo mode
        </span>
        {week && (
          <span>
            Week {week} of {totalWeeks} · {semester} Semester {session}
          </span>
        )}
        {viewing && (
          <span>
            Viewing as <span className="text-white font-semibold">{viewing}</span>
          </span>
        )}
        <span className="ml-auto flex items-center gap-4">
          <Link href="/demo" className="inline-flex items-center gap-1 hover:text-white">
            <Users size={13} /> Switch role
          </Link>
          <button onClick={reset} disabled={resetting} className="inline-flex items-center gap-1 hover:text-white">
            <RotateCcw size={13} className={resetting ? "animate-spin" : ""} /> Reset demo
          </button>
          <button onClick={leave} className="inline-flex items-center gap-1 hover:text-white">
            <LogOut size={13} /> Exit
          </button>
        </span>
      </div>
    </div>
  );
}
