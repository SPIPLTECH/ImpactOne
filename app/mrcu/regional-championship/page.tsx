"use client";

import MrcuShell from "@/components/MrcuShell";
import RegionalChampionshipHub from "@/components/RegionalChampionshipHub";

export default function MrcuRegionalChampionshipPage() {
  return (
    <MrcuShell title="Regional Championship" activeKey="regional-championship">
      <RegionalChampionshipHub />
    </MrcuShell>
  );
}
