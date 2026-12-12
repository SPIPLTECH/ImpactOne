"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PortalShell from "@/components/PortalShell";
import { REGIONAL_SCORES } from "@/data/regionalScores";
import { CRITERIA_COLORS } from "@/components/PointsInfographic";

// Bar order requested: Nagpur, Wardha, Chandrapur, Bhandara, Gondiya, Gadchiroli
const ORDER = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];
// Stacked bottom to top: MKCL Yearly Targets, Race to Recognition, District Excellence.
// Index = position in each district's `summary` array.
const STACK = [
  { idx: 2, name: "MKCL Yearly Targets", max: 300, color: CRITERIA_COLORS.mkcl },
  { idx: 1, name: "Race to Recognition", max: 300, color: CRITERIA_COLORS.race },
  { idx: 0, name: "District Excellence Championship", max: 600, color: CRITERIA_COLORS.excellence },
];
const LEGEND = [...STACK].reverse();
const MAX = 1200;
const GRID = [0, 300, 600, 900, 1200];
// Chart height follows the window so the whole page fits without scrolling.
const plotHeightFor = (winH: number) => Math.max(200, Math.min(440, winH - 380));

const f2 = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 18,
  border: "1px solid #ececf1",
  padding: "18px 24px 16px",
  boxShadow: "0 1px 2px rgba(20,20,40,.04), 0 8px 24px rgba(20,20,40,.05)",
};

function Segment({ value, color, h, big }: { value: number; color: string; h: number; big?: boolean }) {
  return (
    <div
      style={{
        height: (value / MAX) * h, background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 800, fontSize: big ? 18 : 12.5, overflow: "hidden", whiteSpace: "nowrap",
      }}
    >
      {big ? value : f2(value)}
    </div>
  );
}

export default function PortalOverviewPage() {
  const router = useRouter();
  const [plotH, setPlotH] = useState(300);
  useEffect(() => {
    const fit = () => setPlotH(plotHeightFor(window.innerHeight));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const px = (v: number) => (v / MAX) * plotH;
  const rows = ORDER.filter((d) => REGIONAL_SCORES[d]).map((d) => ({ district: d, ...REGIONAL_SCORES[d] }));
  const go = (district: string) => router.push(`/portal/points-calculations?district=${encodeURIComponent(district)}`);

  const column = (key: string, label: string, bold: boolean, onClick: (() => void) | undefined, bar: React.ReactNode) => (
    <div key={key} onClick={onClick} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", cursor: onClick ? "pointer" : "default" }}>
      <div style={{ height: plotH, width: "78%", maxWidth: 120, position: "relative" }}>{bar}</div>
      <div style={{ marginTop: 8, whiteSpace: "nowrap", fontSize: 14, fontWeight: bold ? 800 : 600, color: "#1a1a1f" }}>{label}</div>
    </div>
  );

  return (
    <PortalShell title="Overview">
      <section style={card}>
        <h2 style={{ textAlign: "center", fontSize: 20, fontWeight: 800, letterSpacing: 0.5, margin: "0 0 4px", color: "#1a1a1f" }}>
          REGIONAL CHAMPION – VIDARBHA EAST
        </h2>

        <div style={{ overflowX: "auto", paddingTop: 22 }}>
          <div style={{ minWidth: 640, display: "flex", gap: 8 }}>
            {/* Y axis */}
            <div style={{ position: "relative", width: 44, height: plotH, flexShrink: 0 }}>
              {GRID.map((g) => (
                <span key={g} style={{ position: "absolute", right: 8, bottom: px(g) - 8, fontSize: 13, color: "#55555c" }}>
                  {g}
                </span>
              ))}
            </div>

            <div style={{ flex: 1, position: "relative" }}>
              {/* Dashed grid lines */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: plotH, pointerEvents: "none" }}>
                {GRID.map((g) => (
                  <div key={g} style={{ position: "absolute", left: 0, right: 0, bottom: px(g), borderTop: "2px dashed #dedee3" }} />
                ))}
              </div>

              <div style={{ position: "relative", display: "flex", gap: 6 }}>
                {/* Maximum marks bar */}
                {column(
                  "max",
                  "Maximum",
                  true,
                  undefined,
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", flexDirection: "column-reverse" }}>
                    {STACK.map((s) => (
                      <Segment key={s.name} value={s.max} color={s.color} h={plotH} big />
                    ))}
                  </div>
                )}

                {/* Districts: filled marks inside a dashed 1,200 outline */}
                {rows.map((r) =>
                  column(
                    r.district,
                    r.district,
                    false,
                    () => go(r.district),
                    <>
                      <div
                        style={{
                          position: "absolute", inset: 0, border: "2px dashed #c4c4ca", borderBottom: 0,
                          borderRadius: "6px 6px 0 0", background: "#f7f7f8",
                        }}
                      />
                      <div
                        title={`${r.district}: ${f2(r.total)} / 1,200 (click for calculation)`}
                        style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", flexDirection: "column-reverse" }}
                      >
                        {STACK.map((s) => (
                          <Segment key={s.name} value={r.summary[s.idx].marks} color={s.color} h={plotH} />
                        ))}
                        <div style={{ textAlign: "center", fontWeight: 800, fontSize: 14, color: "#1a1a1f", paddingBottom: 4, whiteSpace: "nowrap" }}>
                          {f2(r.total)}
                        </div>
                      </div>
                    </>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "6px 22px" }}>
          {LEGEND.map((s) => (
            <span key={s.name} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#555" }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: s.color, display: "inline-block" }} />
              {s.name} <span style={{ color: "#9a9aa8" }}>({s.max})</span>
            </span>
          ))}
        </div>
      </section>
    </PortalShell>
  );
}
