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
    demo?.role === "student" ? `${demo.name} (student)` : demo?.role === "advisor" ? `${demo.name} (advisor)` : null;

  return (
    <div className="bg-accent-blue/10 border-b border-accent-blue/20 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-text-secondary">
        <span className="inline-flex items-center gap-1.5 text-accent-blue font-mono uppercase tracking-wider">
          <FlaskConical size={13} /> Demo mode
        </span>
        {week && (
          <span>
            Week {week} of {totalWeeks} · {semester} Semester {session}
          </span>
        )}
        {viewing && (
          <span>
            Viewing as: <span className="text-text-primary">{viewing}</span>
          </span>
        )}
        <span className="ml-auto flex items-center gap-4">
          <Link href="/demo" className="inline-flex items-center gap-1 hover:text-text-primary">
            <Users size={13} /> Switch role
          </Link>
          <button onClick={reset} disabled={resetting} className="inline-flex items-center gap-1 hover:text-text-primary">
            <RotateCcw size={13} className={resetting ? "animate-spin" : ""} /> Reset demo
          </button>
          <button onClick={leave} className="inline-flex items-center gap-1 hover:text-text-primary">
            <LogOut size={13} /> Exit
          </button>
        </span>
      </div>
    </div>
  );
}
