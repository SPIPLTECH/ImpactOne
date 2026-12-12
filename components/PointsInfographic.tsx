"use client";

// "Regional Champion – Vidarbha East 2026 · 1,200 points" poster, styled like the official
// image, with its three coloured bands placed side by side so the whole chart fits on one
// screen (they stack on narrow screens). Shown at the top of How Points Work.
export const CRITERIA_COLORS = { excellence: "#1b6e66", race: "#375a8f", mkcl: "#977022" };

const SECTIONS: {
  title: string;
  points: string;
  color: string;
  rows: { name: string; sub?: string; tag?: string; marks: number }[];
}[] = [
  {
    title: "District Excellence Championship",
    points: "600 Points · 50%",
    color: CRITERIA_COLORS.excellence,
    rows: [
      { name: "School Seminars", sub: "60% of district schools", marks: 100 },
      { name: "Students Reached", sub: "40% of district students", marks: 100 },
      { name: "Parents Reached", sub: "40% of district parents", marks: 100 },
      { name: "Teachers Reached", sub: "50% of district teachers", marks: 100 },
      { name: "Career Guidance", sub: "50% of district schools", marks: 100 },
      { name: "Other Events", sub: "60% of district schools", marks: 100 },
    ],
  },
  {
    title: "Race to Recognition",
    points: "300 Points · 25%",
    color: CRITERIA_COLORS.race,
    rows: [
      { name: "Index 1", marks: 150 },
      { name: "Index 2", marks: 50 },
      { name: "Index 3", marks: 70 },
      { name: "Index 4", marks: 30 },
    ],
  },
  {
    title: "MKCL Yearly Targets",
    points: "300 Points · 25%",
    color: CRITERIA_COLORS.mkcl,
    rows: [
      { name: "MS-CIT", tag: "Business", marks: 50 },
      { name: "KLiC", tag: "Business", marks: 50 },
      { name: "MOM", tag: "Footfall", marks: 50 },
      { name: "AI Masterclass", tag: "Footfall", marks: 50 },
      { name: "ODOT 1", tag: "Marketing", marks: 50 },
      { name: "ODOT 2", tag: "Marketing", marks: 50 },
    ],
  },
];

export default function PointsInfographic() {
  return (
    <div style={{ width: "100%", textAlign: "center", color: "#1a1a1f" }}>
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 0.5, color: "#55555c", lineHeight: 1.1 }}>REGIONAL CHAMPION</div>
      <div style={{ fontSize: 12.5, letterSpacing: 3, marginTop: 3 }}>VIDARBHA EAST 2026</div>
      <div style={{ fontSize: 28, fontWeight: 800, margin: "0 0 10px", lineHeight: 1.2 }}>1,200 POINTS</div>

      <div
        style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
          borderRadius: 10, overflow: "hidden", boxShadow: "0 6px 20px rgba(20,20,40,.12)",
        }}
      >
        {SECTIONS.map((s) => (
          <div key={s.title} style={{ background: s.color, color: "#fff", padding: "12px 22px 4px" }}>
            <div style={{ fontSize: 14.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.25, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {s.title}
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, margin: "0 0 6px" }}>{s.points}</div>
            {s.rows.map((r) => (
              <div
                key={r.name}
                style={{ display: "flex", alignItems: "center", gap: 10, textAlign: "left", borderTop: "1px solid rgba(255,255,255,.26)", padding: "5px 2px", minHeight: 30 }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.25 }}>{r.name}</div>
                  {r.sub && <div style={{ fontSize: 12, opacity: 0.88, lineHeight: 1.3 }}>{r.sub}</div>}
                </div>
                {r.tag && <span style={{ fontSize: 12, opacity: 0.88 }}>{r.tag}</span>}
                <span style={{ fontSize: 19, fontWeight: 800, minWidth: 42, textAlign: "right" }}>{r.marks}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.8, marginTop: 10 }}>CONSISTENCY · EXCELLENCE · IMPACT</div>
    </div>
  );
}
