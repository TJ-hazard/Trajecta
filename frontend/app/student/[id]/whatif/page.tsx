"use client";

import WhatIfPanel from "@/components/student/WhatIfPanel";
import PageHeader from "@/components/ui/PageHeader";

export default function StudentWhatIf() {
  return (
    <>
      <PageHeader
        eyebrow="Plan ahead"
        title={<>What <em className="accent-italic">if…?</em></>}
        subtitle="Try changes and see how your risk and projected grades would respond. Nothing here is saved."
      />
      <WhatIfPanel />
    </>
  );
}
