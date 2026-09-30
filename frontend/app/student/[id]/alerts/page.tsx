"use client";

import { useStudentData } from "@/components/student/StudentDataProvider";
import AlertItem from "@/components/ui/AlertItem";
import PageHeader from "@/components/ui/PageHeader";

export default function StudentAlerts() {
  const { prediction, detail } = useStudentData();
  const alerts = prediction.alerts;
  const advisor = detail.advisor;

  return (
    <>
      <PageHeader
        eyebrow="Needs attention"
        title="Alerts"
        subtitle={
          advisor
            ? `Your adviser, ${advisor.name}, sees these too and may reach out.`
            : "Warnings about your courses this semester."
        }
      />
      {alerts.length ? (
        <div className="space-y-3 max-w-3xl">
          {alerts.map((a) => (
            <AlertItem key={a.id} alert={a} />
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center max-w-md">
          <p className="font-serif font-semibold">No alerts</p>
          <p className="text-ink-2 text-sm mt-1">Nothing needs attention right now. Keep it up.</p>
        </div>
      )}
    </>
  );
}
