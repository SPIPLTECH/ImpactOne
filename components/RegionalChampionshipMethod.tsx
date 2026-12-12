"use client";

import { ReactNode } from "react";
import PointsInfographic from "@/components/PointsInfographic";

// Content below is the Regional Championship 2026 – Calculation Methodology
// document, reproduced as written. Shared by the DCU and MRCU portals.

const box: React.CSSProperties = { marginBottom: 18 };
const h2: React.CSSProperties = { fontSize: 20, margin: "0 0 10px", color: "#222" };
const h3: React.CSSProperties = { fontSize: 15.5, margin: "16px 0 8px", color: "#e8003f" };
const p: React.CSSProperties = { fontSize: 14, lineHeight: 1.6, color: "#444", margin: "0 0 10px" };

function Frac({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", margin: "0 6px" }}>
      <span style={{ padding: "0 6px 2px", borderBottom: "1.5px solid #333" }}>{top}</span>
      <span style={{ padding: "2px 6px 0" }}>{bottom}</span>
    </span>
  );
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        background: "#fafafa",
        border: "1px solid #eee",
        borderRadius: 8,
        padding: "14px 16px",
        margin: "10px 0 14px",
        textAlign: "center",
        fontSize: 15,
        color: "#222",
        overflowX: "auto",
      }}
    >
      {children}
    </div>
  );
}

function Table({ head, rows, boldLast }: { head: string[]; rows: ReactNode[][]; boldLast?: boolean }) {
  return (
    <div style={{ overflowX: "auto", marginBottom: 14 }}>
      <table className="data-table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} style={i === head.length - 1 && head[i] === "Marks" ? { textAlign: "right" } : undefined}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} style={boldLast && ri === rows.length - 1 ? { fontWeight: 700 } : undefined}>
              {r.map((c, ci) => (
                <td key={ci} style={head[ci] === "Marks" ? { textAlign: "right" } : undefined}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RegionalChampionshipMethod() {
  return (
    <div style={{ maxWidth: 1280 }}>
      <div className="admin-panel-block" style={box}>
        <PointsInfographic />
      </div>

      <div className="admin-panel-block" style={box}>
        <h2 style={h2}>District Excellence Championship (600 marks)</h2>
        <p style={p}>
          This criterion measures the impact each district created and how many people it reached across each demographic: schools,
          students, parents and teachers. It has six items of 100 marks each. Each district receives its own target based on its size. Students,
          parents and teachers reached are counts of people: students in schools where seminars were held, parents who attended parent
          meetings, and teachers who attended teacher orientation sessions.
        </p>
        <p style={p}>Each item is scored in two steps.</p>

        <h3 style={h3}>Step 1: Each district&apos;s achievement</h3>
        <Formula>
          Achievement = <Frac top="Actual" bottom="Target" />
        </Formula>

        <h3 style={h3}>Step 2: Comparison with the best district</h3>
        <p style={p}>
          The district with the highest achievement receives the full 100 marks. Every other district receives marks in proportion to the best district.
        </p>
        <Formula>
          Marks = <Frac top="District’s achievement" bottom="Best district’s achievement" /> × 100
        </Formula>
        <p style={p}>Because each district is measured against its own target, scoring stays fair between large and small districts.</p>
        <Formula>
          <strong>District Excellence Championship total = Sum of marks for all six items</strong>
        </Formula>
      </div>

      <div className="admin-panel-block" style={box}>
        <h2 style={h2}>Race to Recognition (300 marks)</h2>
        <p style={p}>
          ALCs are assessed on four indexes. Each index carries its own weightage based on its importance, and the 300 marks are allocated according to that weightage.
        </p>
        <p style={p}>For each index:</p>
        <Formula>
          Qualified % = <Frac top="ALCs qualified" bottom="Total ALCs in the district" />
          <div style={{ marginTop: 12 }}>Marks = Qualified % × Index marks</div>
        </Formula>
        <Formula>
          <strong>Race to Recognition total = Index 1 + Index 2 + Index 3 + Index 4</strong>
        </Formula>
      </div>

      <div className="admin-panel-block" style={box}>
        <h2 style={h2}>MKCL Yearly Targets (300 marks)</h2>
        <p style={p}>Six items of 50 marks each, grouped under three heads: Business, Footfall and Marketing.</p>

        <h3 style={h3}>KLiC, MOM, AI Masterclass, ODOT 1 and ODOT 2</h3>
        <Formula>
          Achievement = <Frac top="Actual" bottom="Target" />
          <div style={{ marginTop: 12 }}>Marks = Achievement × 50</div>
        </Formula>
        <p style={p}>Achievement is counted up to 100% only. Exceeding the target still gives 50 marks.</p>

        <h3 style={h3}>MS-CIT</h3>
        <p style={p}>
          MS-CIT has three seasons: Summer, Monsoon and Winter. Achievement is calculated for each season and then averaged.
        </p>
        <Formula>
          Season achievement = <Frac top="Season admissions" bottom="Season target" />
          <div style={{ marginTop: 12 }}>
            Average = <Frac top="Summer + Monsoon + Winter" bottom="3" />
          </div>
          <div style={{ marginTop: 12 }}>Marks = Average × 50</div>
        </Formula>
        <Formula>
          <strong>MKCL Yearly Targets total = MS-CIT + KLiC + MOM + AI Masterclass + ODOT 1 + ODOT 2</strong>
        </Formula>
      </div>

      <div className="admin-panel-block" style={box}>
        <h2 style={h2}>Final score and ranking</h2>
        <Formula>
          <strong>
            Total = District Excellence Championship + Race to Recognition + MKCL Yearly Targets (out of 1,200)
          </strong>
        </Formula>
        <p style={p}>Districts are ranked from the highest total to the lowest. The highest total is ranked 1st.</p>
      </div>

      <div className="admin-panel-block" style={box}>
        <h2 style={h2}>Data sources</h2>
        <Table
          head={["Data", "Source"]}
          rows={[
            ["MS-CIT, KLiC, MOM, AI Masterclass, ODOT", "Data Studio MKCL"],
            ["ALC qualification", "Race to Recognition assessment records"],
            ["Number of schools", "Open India Data, Maharashtra schools count 2025"],
            ["Number of students", "UDISE+ district-wise enrolment"],
            ["Number of teachers", "UDISE+ district-wise teacher count"],
            ["Number of parents", "District base data used for the scorecard"],
            ["Championship activities", "Verified DCU event records from ImpactOne"],
          ]}
        />
      </div>
    </div>
  );
}
