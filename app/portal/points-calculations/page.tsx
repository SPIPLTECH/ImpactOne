"use client";

import { useEffect, useState } from "react";
import PortalShell from "@/components/PortalShell";
import DistrictPointsView from "@/components/DistrictPointsView";
import usePinnedTopbar from "@/components/usePinnedTopbar";

function Body() {
  const topH = usePinnedTopbar();
  const [district, setDistrict] = useState("");

  // Deep link from the Overview chart, e.g. /portal/points-calculations?district=Nagpur
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("district");
    if (d) setDistrict(d);
  }, []);

  return <DistrictPointsView key={district} tabbed stickyTop={topH} initialDistrict={district} />;
}

export default function PortalPointsCalculationsPage() {
  return (
    <PortalShell title="Points Calculations" subtitle="Choose a district, then a tab, to see how its points were calculated">
      <Body />
    </PortalShell>
  );
}
