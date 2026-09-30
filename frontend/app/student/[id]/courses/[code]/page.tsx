"use client";

import { ArrowLeft, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import CourseDetailView from "@/components/student/CourseDetailView";
import { useStudentData } from "@/components/student/StudentDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import { courseSlug } from "@/lib/api";

export default function StudentCourse() {
  const { code: slug } = useParams<{ code: string }>();
  const { id, detail } = useStudentData();
  const course = detail.courses.find((c) => courseSlug(c.code) === slug);

  return (
    <>
      <Link href={`/student/${id}/courses`} className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink mb-4">
        <ArrowLeft size={14} /> All courses
      </Link>
      {course ? (
        <>
          <PageHeader
            eyebrow={course.code}
            title={course.title}
            subtitle={`${course.units} units${course.attempt > 1 ? ` · attempt ${course.attempt}` : ""}`}
            action={
              <Link href={`/student/${id}/whatif`} className="btn-ghost">
                <FlaskConical size={14} /> Try what-if
              </Link>
            }
          />
          <CourseDetailView code={course.code} />
        </>
      ) : (
        <p className="text-ink-2">Course not found.</p>
      )}
    </>
  );
}
