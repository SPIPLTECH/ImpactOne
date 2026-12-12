"use client";

import PortalShell from "@/components/PortalShell";
import DistrictEventsView from "@/components/DistrictEventsView";
import usePinnedTopbar from "@/components/usePinnedTopbar";

function Body() {
  const topH = usePinnedTopbar();
  return <DistrictEventsView stickyTop={topH} />;
}

export default function PortalDistrictEventsPage() {
  return (
    <PortalShell title="District-wise Events" subtitle="Approved check-ins and event videos of every district (view only)">
      <Body />
    </PortalShell>
  );
}
