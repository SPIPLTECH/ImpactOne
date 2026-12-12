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
    <div style={{ maxWidth: 1000 }}>
      <div style={{ position: "sticky", top: stickyTop, zIndex: 15, background: "#f4f5f7", padding: "4px 0 12px", display: "flex", gap: 10, flexWrap: "wrap" }}>
        {DISTRICTS.map((d) => (
          <button
            key={d}
            className="btn-mini"
            style={{ background: district === d ? "#e8003f" : "#eee", color: district === d ? "#fff" : "#333" }}
            onClick={() => setDistrict(d)}
          >
            {d}
          </button>
        ))}
      </div>

      {!s && <div className="empty-note">Choose a district to see how its points and marks were calculated.</div>}

      {s && (
        <>
          <div className="admin-panel-block" style={block}>
            <div style={{ fontSize: 13, color: "#888" }}>Regional Championship 2026 | District Calculations</div>
            <h1 style={{ fontSize: 26, margin: "4px 0 6px", color: "#e8003f" }}>{district}</h1>
            <div style={{ fontSize: 16, color: "#222", fontWeight: 600 }}>
              Rank {s.rank} of 6 | {m2(s.total)} out of 1,200
            </div>
          </div>

          {tabbed && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 6, marginBottom: 18, background: "#fff", borderRadius: 14, border: "1px solid #ececf1" }}>
              {SECTIONS.map(([k, label]) => {
                const on = section === k;
                return (
                  <button
                    key={k}
                    onClick={() => setSection(k)}
                    style={{
                      border: 0, cursor: "pointer", padding: "10px 18px", borderRadius: 10, fontSize: 14, fontWeight: 700, fontFamily: "inherit",
                      background: on ? "#e8003f" : "#f4f5f7", color: on ? "#fff" : "#333",
                      boxShadow: on ? "0 4px 12px rgba(232,0,63,.3)" : "none",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {tabbed && !section && <div className="empty-note">Click a tab above to see {district}&rsquo;s details.</div>}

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
