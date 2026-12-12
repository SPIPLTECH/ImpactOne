"use client";

import DcuShell from "../_components/DcuShell";
import RegionalChampionshipHub from "@/components/RegionalChampionshipHub";

export default function DcuRegionalChampionshipPage() {
  return (
    <DcuShell title="Regional Championship" activeKey="regional-championship">
      <RegionalChampionshipHub />
    </DcuShell>
  );
}
