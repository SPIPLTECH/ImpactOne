"use client";

import MrcuShell from "@/components/MrcuShell";
import DistrictEventsView from "@/components/DistrictEventsView";

export default function MrcuDistrictEventsPage() {
  return (
    <MrcuShell title="District Events" activeKey="district-events">
      <DistrictEventsView />
    </MrcuShell>
  );
}
