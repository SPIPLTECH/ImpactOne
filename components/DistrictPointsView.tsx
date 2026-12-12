"use client";

import { useState } from "react";
import { REGIONAL_SCORES } from "@/data/regionalScores";

const DISTRICTS = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];

const n = (v: number | null | undefined, dec = 0) =>
  v === null || v === undefined
    ? ""
    : v.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(v) ? 0 : dec, maximumFractionDigits: dec });
const m2 = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const block: React.CSSProperties = { marginBottom: 18 };
const h2: React.CSSProperties = { fontSize: 18, margin: "0 0 6px", color: "#222" };
const note: React.CSSProperties = { fontSize: 13, color: "#666", margin: "0 0 12px", lineHeight: 1.5 };
const right: React.CSSProperties = { textAlign: "right" };

function Wrap({ children }: { children: React.ReactNode }) {
  return <div style={{ overflowX: "auto" }}>{children}</div>;
}

type Section = "summary" | "excellence" | "race" | "mkcl";
const SECTIONS: [Section, string][] = [
  ["summary", "Score summary"],
  ["excellence", "District Excellence Championship"],
  ["race", "Race to Recognition"],
  ["mkcl", "MKCL Yearly Targets"],
];

// Accent per tab: Score summary, District Excellence, Race to Recognition, MKCL
const TAB_COLORS = [
  { color: "#e8003f", tint: "#ffe9ee" },
  { color: "#1b6e66", tint: "#e2f3f0" },
  { color: "#375a8f", tint: "#e7eef9" },
  { color: "#977022", tint: "#f7efdf" },
];

const CSS = `
.dpv-panel{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #ececf1;border-radius:16px;padding:12px 16px;box-shadow:0 1px 2px rgba(20,20,40,.04),0 6px 18px rgba(20,20,40,.05)}
.dpv-label{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8a8a96;margin-right:4px}
.dpv-track{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;background:#f1f2f5;border-radius:12px}
.dpv-pill{border:0;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:700;color:#4a4a55;background:transparent;padding:8px 14px;border-radius:9px;display:inline-flex;align-items:center;gap:7px;transition:background .15s,color .15s}
.dpv-pill:hover{background:rgba(255,255,255,.75);color:#1a1a1f}
.dpv-pill.on{background:#e8003f;color:#fff;box-shadow:0 4px 12px rgba(232,0,63,.28)}
.dpv-rankbig{font-size:12px;font-weight:800;color:#b0002f;background:#ffe9ee;padding:3px 10px;border-radius:999px;white-space:nowrap}
.dpv-head{background:#fff;border:1px solid #ececf1;border-radius:16px;padding:18px 20px;box-shadow:0 1px 2px rgba(20,20,40,.04),0 6px 18px rgba(20,20,40,.05)}
.dpv-stat{background:#fafafc;border:1px solid #ececf1;border-top:3px solid;border-radius:12px;padding:9px 14px;min-width:170px}
.dpv-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:6px;background:#fff;border:1px solid #ececf1;border-radius:14px;box-shadow:0 1px 2px rgba(20,20,40,.04)}
.dpv-tab{--c:#e8003f;--t:#ffe9ee;border:0;cursor:pointer;font-family:inherit;font-size:14px;font-weight:700;color:#4a4a55;background:transparent;padding:10px 16px;border-radius:10px;display:inline-flex;align-items:center;gap:8px;transition:background .15s,color .15s}
.dpv-tab:hover{background:var(--t);color:var(--c)}
.dpv-tab.on{background:var(--c);color:#fff;box-shadow:0 6px 14px -4px var(--c)}
.dpv-dot{width:9px;height:9px;border-radius:50%;background:var(--c)}
.dpv-tab.on .dpv-dot{background:#fff}
.dpv-hint{text-align:center;color:#7b7b88;font-size:14px;padding:30px 16px;background:#fff;border:1px dashed #dcdde3;border-radius:16px}
`;

// tabbed = true (portal "Points Calculations"): after picking a district, the four
// sections are tabs and a section's details appear only once its tab is clicked.
export default function DistrictPointsView({
  stickyTop = 0,
  initialDistrict = "",
  tabbed = false,
}: {
  stickyTop?: number;
  initialDistrict?: string;
  tabbed?: boolean;
}) {
  const [picked, setPicked] = useState("");
  const [section, setSection] = useState<Section | "">("");
  const district = picked || (DISTRICTS.includes(initialDistrict) ? initialDistrict : "");
  const s = district ? REGIONAL_SCORES[district] : null;
  const setDistrict = (d: string) => {
    setPicked(d);
    setSection("");
  };
  const show = (k: Section) => !tabbed || section === k;

  return (
    <div style={{ maxWidth: 1180 }}>
      <style>{CSS}</style>

      {/* District picker, pinned under the page title */}
      <div style={{ position: "sticky", top: stickyTop, zIndex: 15, background: "#f4f5f7", padding: "0 12px 14px", margin: "0 -12px" }}>
        <div className="dpv-panel">
          <span className="dpv-label">District</span>
          <div className="dpv-track">
            {DISTRICTS.map((d) => (
              <button key={d} className={"dpv-pill" + (district === d ? " on" : "")} onClick={() => setDistrict(d)}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!s && <div className="dpv-hint">Choose a district above to see how its points and marks were calculated.</div>}

      {s && (
        <>
          {/* District header: rank, total and the three criterion totals */}
          <div className="dpv-head" style={block}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 220px" }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#1a1a1f", lineHeight: 1.1 }}>{district}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                  <span className="dpv-rankbig">Rank {s.rank} of 6</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1a1f" }}>
                    {m2(s.total)} <span style={{ color: "#9a9aa8", fontWeight: 600 }}>/ 1,200</span>
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {s.summary.map((c, i) => (
                  <div key={c.name} className="dpv-stat" style={{ borderTopColor: TAB_COLORS[i + 1].color }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: "#6b6b78" }}>{SECTIONS[i + 1][1]}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: TAB_COLORS[i + 1].color, marginTop: 2 }}>
                      {m2(c.marks)} <span style={{ fontSize: 12, color: "#9a9aa8", fontWeight: 600 }}>/ {n(c.outOf)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {tabbed && (
            <div className="dpv-tabs" style={{ marginBottom: 16 }}>
              {SECTIONS.map(([k, label], i) => (
                <button
                  key={k}
                  className={"dpv-tab" + (section === k ? " on" : "")}
                  style={{ "--c": TAB_COLORS[i].color, "--t": TAB_COLORS[i].tint } as React.CSSProperties}
                  onClick={() => setSection(k)}
                >
                  <span className="dpv-dot" />
                  {label}
                </button>
              ))}
            </div>
          )}

          {tabbed && !section && (
            <div className="dpv-hint">Choose one of the tabs above to see {district}&rsquo;s detailed calculation.</div>
          )}

          {show("summary") && <div className="admin-panel-block" style={block}>
            <h2 style={h2}>Score summary</h2>
            <Wrap>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Criterion</th>
                    <th style={right}>Marks</th>
                    <th style={right}>Out of</th>
                    <th style={right}>Rank in criterion</th>
                  </tr>
                </thead>
                <tbody>
                  {s.summary.map((r) => (
                    <tr key={r.name}>
                      <td>{r.name}</td>
                      <td style={right}>{m2(r.marks)}</td>
                      <td style={right}>{n(r.outOf)}</td>
                      <td style={right}>{r.rank}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700 }}>
                    <td>Total</td>
                    <td style={right}>{m2(s.total)}</td>
                    <td style={right}>1,200</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </Wrap>
          </div>}

          {show("excellence") && <div className="admin-panel-block" style={block}>
            <h2 style={h2}>District Excellence Championship</h2>
            <p style={note}>Achievement = Actual ÷ Target. Marks = (Achievement ÷ Best district’s achievement) × 100.</p>
            <Wrap>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Target basis</th>
                    <th style={right}>Target</th>
                    <th style={right}>Actual</th>
                    <th style={right}>Achievement</th>
                    <th style={right}>Best district</th>
                    <th style={right}>Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {s.excellence.map((r) => (
                    <tr key={r.item}>
                      <td>{r.item}</td>
                      <td>{r.pct}% of {n(r.base)} {r.noun}</td>
                      <td style={right}>{n(r.target)}</td>
                      <td style={right}>{n(r.actual)}</td>
                      <td style={right}>{r.ach}</td>
                      <td style={right}>{r.best}</td>
                      <td style={right}>{m2(r.marks)}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700 }}>
                    <td colSpan={6}>Total</td>
                    <td style={right}>{m2(s.summary[0].marks)}</td>
                  </tr>
                </tbody>
              </table>
            </Wrap>
          </div>}

          {show("race") && <div className="admin-panel-block" style={block}>
            <h2 style={h2}>Race to Recognition</h2>
            <p style={note}>Qualified % = ALCs qualified ÷ Total ALCs. Marks = Qualified % × Index marks.</p>
            <Wrap>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Index</th>
                    <th style={right}>Index marks</th>
                    <th style={right}>Total ALCs</th>
                    <th style={right}>ALCs qualified</th>
                    <th style={right}>Qualified %</th>
                    <th style={right}>Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {s.race.map((r) => (
                    <tr key={r.index}>
                      <td>{r.index}</td>
                      <td style={right}>{r.indexMarks}</td>
                      <td style={right}>{n(r.totalAlcs)}</td>
                      <td style={right}>{n(r.qualified)}</td>
                      <td style={right}>{r.pct}</td>
                      <td style={right}>{m2(r.marks)}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700 }}>
                    <td>Total</td>
                    <td style={right}>300</td>
                    <td colSpan={3} />
                    <td style={right}>{m2(s.summary[1].marks)}</td>
                  </tr>
                </tbody>
              </table>
            </Wrap>
          </div>}

          {show("mkcl") && <div className="admin-panel-block" style={block}>
            <h2 style={h2}>MKCL Yearly Targets</h2>
            <p style={note}>
              Achievement = Actual ÷ Target, counted up to 100%. Marks = Achievement × 50. MS-CIT uses the average of three seasons.
            </p>
            <Wrap>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th style={right}>Target</th>
                    <th style={right}>Actual</th>
                    <th style={right}>Achievement</th>
                    <th style={right}>Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {s.mkcl.map((r) => (
                    <tr key={r.item}>
                      <td>{r.item}</td>
                      <td style={right}>{n(r.target, 2)}</td>
                      <td style={right}>{n(r.actual, 2)}</td>
                      <td style={right}>{r.ach}</td>
                      <td style={right}>{r.marks === null ? "" : m2(r.marks)}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700 }}>
                    <td colSpan={4}>Total</td>
                    <td style={right}>{m2(s.summary[2].marks)}</td>
                  </tr>
                </tbody>
              </table>
            </Wrap>
          </div>}
        </>
      )}
    </div>
  );
}
