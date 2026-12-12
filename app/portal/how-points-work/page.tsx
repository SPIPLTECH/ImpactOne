"use client";

import PortalShell from "@/components/PortalShell";
import RegionalChampionshipMethod from "@/components/RegionalChampionshipMethod";
import usePinnedTopbar from "@/components/usePinnedTopbar";

function Body() {
  usePinnedTopbar();
  return <RegionalChampionshipMethod />;
}

export default function PortalHowPointsWorkPage() {
  return (
    <PortalShell title="How Points Work" subtitle="Regional Championship 2026 | Calculation methodology of the 1,200 marks">
      <Body />
    </PortalShell>
  );
}
