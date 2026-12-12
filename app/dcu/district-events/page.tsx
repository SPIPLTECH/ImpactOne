"use client";

import DcuShell from "../_components/DcuShell";
import DistrictEventsView from "@/components/DistrictEventsView";

export default function DcuDistrictEventsPage() {
  return (
    <DcuShell title="District Events" activeKey="district-events">
      <DistrictEventsView />
    </DcuShell>
  );
}
