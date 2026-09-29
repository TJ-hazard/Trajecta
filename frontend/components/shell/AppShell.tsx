"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import DemoBanner from "@/components/demo/DemoBanner";
import Logo from "@/components/ui/Logo";
import type { Semester } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  exact?: boolean;
}

interface Props {
  nav: NavItem[];
  identity: { name: string; role: string; icon: LucideIcon };
  semester?: Semester | null;
  children: React.ReactNode;
}

export default function AppShell({ nav, identity, semester, children }: Props) {
  const pathname = usePathname();
  const isActive = (item: NavItem) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));

  return (
    <div className="min-h-screen flex flex-col">
      <DemoBanner
        {...(semester && {
          session: semester.session,
          semester: semester.semester,
          week: semester.current_week,
          totalWeeks: semester.total_weeks,
        })}
      />
      <div className="flex flex-1">
        {/* Sidebar (desktop) */}
        <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-bg-border bg-bg-secondary/80">
          <div className="px-5 py-5 border-b border-bg-border">
            <Logo href="/demo" />
          </div>
          <div className="px-3 py-4 border-b border-bg-border">
            <div className="flex items-center gap-3 p-3 bg-bg-elevated rounded-xl">
              <span className="w-9 h-9 rounded-full bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center shrink-0">
                <identity.icon size={16} className="text-accent-blue" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-display font-semibold truncate">{identity.name}</p>
                <p className="text-text-secondary text-xs font-mono">{identity.role}</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive(item)
                    ? "text-accent-blue bg-accent-blue/10 border border-accent-blue/20"
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated border border-transparent"
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
                {!!item.badge && (
                  <span className="ml-auto bg-risk-high text-white text-xs font-mono px-1.5 py-0.5 rounded-full min-w-5 text-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="flex-1 min-w-0">
          {/* Top nav (mobile) */}
          <nav className="md:hidden flex gap-1 overflow-x-auto px-3 py-2 border-b border-bg-border bg-bg-secondary/80">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap ${
                  isActive(item) ? "text-accent-blue bg-accent-blue/10" : "text-text-secondary"
                }`}
              >
                <item.icon size={15} /> {item.label}
                {!!item.badge && <span className="text-risk-high font-mono text-xs">{item.badge}</span>}
              </Link>
            ))}
          </nav>
          <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 animate-slide-up">{children}</main>
        </div>
      </div>
    </div>
  );
}
