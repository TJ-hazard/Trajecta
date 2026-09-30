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
  identity: { name: string; role: string };
  /** Small context card at the bottom of the sidebar */
  footer?: { title: string; text: string };
  semester?: Semester | null;
  children: React.ReactNode;
}

const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/, "")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function AppShell({ nav, identity, footer, semester, children }: Props) {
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
        <aside className="hidden md:flex w-[272px] shrink-0 flex-col bg-surface border-r border-line px-[18px] py-[22px]">
          <div className="px-2 pb-5 border-b border-line">
            <Logo href="/demo" />
          </div>
          <div className="flex items-center gap-3 mt-[18px] mb-[22px] px-3.5 py-3 bg-sand rounded-xl">
            <span className="w-10 h-10 rounded-full bg-green text-white flex items-center justify-center text-sm font-bold shrink-0">
              {initials(identity.name)}
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold leading-snug">{identity.name}</p>
              <p className="text-ink-3 text-xs leading-snug">{identity.role}</p>
            </div>
          </div>
          <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-ink-3 px-3 mt-1.5 mb-2">Menu</p>
          <nav className="flex flex-col gap-[3px]">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-[11px] rounded-[10px] text-[15px] transition-colors ${
                  isActive(item)
                    ? "bg-green-soft text-green-dark font-semibold"
                    : "text-ink-2 hover:text-ink hover:bg-sand"
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                {!!item.badge && (
                  <span className="ml-auto bg-risk-high text-white text-[11.5px] font-bold px-2 py-px rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
          {footer && (
            <div className="mt-auto p-3.5 border border-line rounded-xl text-[12.5px] text-ink-2">
              <p className="text-ink text-[13px] font-semibold mb-0.5">{footer.title}</p>
              {footer.text}
            </div>
          )}
        </aside>

        <div className="flex-1 min-w-0">
          {/* Top nav (mobile) */}
          <nav className="md:hidden flex gap-1 overflow-x-auto px-3 py-2 border-b border-line bg-surface">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap ${
                  isActive(item) ? "bg-green-soft text-green-dark font-semibold" : "text-ink-2"
                }`}
              >
                <item.icon size={15} /> {item.label}
                {!!item.badge && <span className="text-risk-high text-xs font-bold">{item.badge}</span>}
              </Link>
            ))}
          </nav>
          <main className="max-w-6xl mx-auto px-4 md:px-9 py-8 animate-slide-up">{children}</main>
        </div>
      </div>
    </div>
  );
}
