"use client";

import { Bell, LayoutDashboard, UserRound, Users } from "lucide-react";

import { AdvisorProvider, useAdvisor } from "@/components/advisor/AdvisorContext";
import AppShell from "@/components/shell/AppShell";

export default function AdvisorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdvisorProvider>
      <AdvisorShell>{children}</AdvisorShell>
    </AdvisorProvider>
  );
}

function AdvisorShell({ children }: { children: React.ReactNode }) {
  const { overview } = useAdvisor();
  return (
    <AppShell
      semester={overview.semester}
      identity={{ name: overview.advisor.name, role: overview.advisor.title, icon: UserRound }}
      nav={[
        { href: "/advisor", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/advisor/students", label: "Students", icon: Users },
        { href: "/advisor/alerts", label: "Alerts", icon: Bell, badge: overview.totals.open_alerts },
      ]}
    >
      {children}
    </AppShell>
  );
}
