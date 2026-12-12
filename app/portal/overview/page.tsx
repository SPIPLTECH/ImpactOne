"use client";

import { useRouter } from "next/navigation";
import PortalShell from "@/components/PortalShell";
import { REGIONAL_SCORES } from "@/data/regionalScores";

// Bar order requested: Nagpur, Wardha, Chandrapur, Bhandara, Gondiya, Gadchiroli
const ORDER = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];
// Red = District Excellence, Yellow = Race to Recognition, Blue = MKCL Yearly Targets
const SEGMENTS = [
  { short: "District Excellence", outOf: 600, color: "#e8003f", text: "#fff" },
  { short: "Race to Recognition", outOf: 300, color: "#f5b301", text: "#3a2a00" },
  { short: "MKCL Yearly Targets", outOf: 300, color: "#2563eb", text: "#fff" },
];
const MAX = 1200; // full marks scale
const PLOT_H = 460; // px
const GRID = [0, 200, 400, 600, 800, 1000, 1200];

const f2 = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 16,
  padding: 22,
  boxShadow: "0 1px 2px rgba(20,20,40,.04), 0 8px 24px rgba(20,20,40,.05)",
};

export default function PortalOverviewPage() {
  const router = useRouter();
  const rows = ORDER.filter((d) => REGIONAL_SCORES[d]).map((d) => ({ district: d, ...REGIONAL_SCORES[d] }));
  const go = (district: string) => router.push(`/portal/points-calculations?district=${encodeURIComponent(district)}`);

  return (
    <PortalShell title="Overview" subtitle="Regional Championship 2026 | Total marks out of 1,200">
      <section style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <h2 style={{ fontSize: 18, margin: 0, color: "#1a1a1f" }}>District-wise Points</h2>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {SEGMENTS.map((c) => (
              <span key={c.short} style={{ fontSize: 12.5, color: "#555", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, background: c.color, display: "inline-block" }} />
                {c.short} <span style={{ color: "#9a9aa8" }}>({c.outOf})</span>
              </span>
            ))}
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 640, display: "flex", gap: 10 }}>
            {/* Y axis */}
            <div style={{ position: "relative", width: 40, height: PLOT_H, marginTop: 34, flexShrink: 0 }}>
              {GRID.map((g) => (
                <span key={g} style={{ position: "absolute", right: 4, bottom: (g / MAX) * PLOT_H - 7, fontSize: 11, color: "#9a9aa8" }}>
                  {g.toLocaleString("en-IN")}
                </span>
              ))}
            </div>

            <div style={{ flex: 1, position: "relative" }}>
              {/* Grid lines */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 34, height: PLOT_H, pointerEvents: "none" }}>
                {GRID.map((g) => (
                  <div key={g} style={{ position: "absolute", left: 0, right: 0, bottom: (g / MAX) * PLOT_H, borderTop: g === 0 ? "1.5px solid #c9cbd3" : "1px dashed #ececf1" }} />
                ))}
              </div>

              {/* Bars */}
              <div style={{ position: "relative", display: "flex", alignItems: "flex-end", height: PLOT_H + 34 }}>
                {rows.map((r) => (
                  <div
                    key={r.district}
                    onClick={() => go(r.district)}
                    title={`${r.district}: ${f2(r.total)} / 1,200 (click for calculation)`}
                    style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer" }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a1f", marginBottom: 6, whiteSpace: "nowrap" }}>{f2(r.total)}</div>
                    <div style={{ width: "78%", maxWidth: 130, display: "flex", flexDirection: "column-reverse", borderRadius: "8px 8px 0 0", overflow: "hidden", boxShadow: "0 4px 14px rgba(20,20,40,.10)" }}>
                      {r.summary.map((s, i) => (
                        <div
                          key={s.name}
                          title={`${SEGMENTS[i].short}: ${f2(s.marks)} / ${s.outOf}`}
                          style={{
                            height: (s.marks / MAX) * PLOT_H,
                            background: SEGMENTS[i].color,
                            color: SEGMENTS[i].text,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12.5,
                            fontWeight: 700,
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {f2(s.marks)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* District names */}
              <div style={{ display: "flex", marginTop: 10 }}>
                {rows.map((r) => (
                  <div key={r.district} style={{ flex: 1, textAlign: "center", fontWeight: 700, fontSize: 14, color: "#1a1a1f" }}>
                    {r.district}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#9a9aa8", marginTop: 14 }}>Bars are drawn on the full 1,200-mark scale. Click a bar to see that district&rsquo;s calculation.</div>
      </section>
    </PortalShell>
  );
}
