"use client";

import { useStudentData } from "@/components/student/StudentDataProvider";
import StudentOverview from "@/components/student/StudentOverview";
import PageHeader from "@/components/ui/PageHeader";

export default function StudentDashboard() {
  const { id, prediction: p } = useStudentData();
  const first = p.student.name.split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow={`Week ${p.semester.current_week} of ${p.semester.total_weeks} · ${p.semester.semester} Semester`}
        title={
          <>
            Welcome back, <em className="accent-italic">{first}</em>
          </>
        }
        subtitle={`${p.student.matric_no} · ${p.student.level} Level ${p.student.department}`}
      />
      <StudentOverview courseHref={(slug) => `/student/${id}/courses/${slug}`} />
    </>
  );
}
