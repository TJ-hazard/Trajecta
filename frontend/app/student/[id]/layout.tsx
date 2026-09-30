"use client";

import { Bell, BookOpen, FlaskConical, LayoutDashboard } from "lucide-react";
import { useParams } from "next/navigation";

import AppShell from "@/components/shell/AppShell";
import { StudentDataProvider, useStudentData } from "@/components/student/StudentDataProvider";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  return (
    <StudentDataProvider id={id}>
      <StudentShell>{children}</StudentShell>
    </StudentDataProvider>
  );
}

function StudentShell({ children }: { children: React.ReactNode }) {
  const { id, prediction } = useStudentData();
  const base = `/student/${id}`;
  const openAlerts = prediction.alerts.filter((a) => a.status === "open").length;

  return (
    <AppShell
      semester={prediction.semester}
      identity={{ name: prediction.student.name, role: `${prediction.student.level} Level · Student` }}
      footer={{
        title: `${prediction.courses.length} courses this semester`,
        text: `${prediction.student.department} · ${prediction.semester.semester} Semester ${prediction.semester.session}`,
      }}
      nav={[
        { href: base, label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: `${base}/courses`, label: "Courses", icon: BookOpen },
        { href: `${base}/whatif`, label: "What-If", icon: FlaskConical },
        { href: `${base}/alerts`, label: "Alerts", icon: Bell, badge: openAlerts },
      ]}
    >
      {children}
    </AppShell>
  );
}
