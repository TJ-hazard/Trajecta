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
      <Link href={`/student/${id}/courses`} className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary mb-4">
        <ArrowLeft size={14} /> All courses
      </Link>
      {course ? (
        <>
          <PageHeader
            title={`${course.code} · ${course.title}`}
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
        <p className="text-text-secondary">Course not found.</p>
      )}
    </>
  );
}
