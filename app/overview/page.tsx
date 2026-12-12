"use client";

import { useRouter } from "next/navigation";
import PortalShell from "@/components/PortalShell";
import { REGIONAL_SCORES } from "@/data/regionalScores";

const COLORS = ["#e8003f", "#f59e0b", "#2563eb"];
const CRITERIA = [
  { name: "District Excellence Championship", short: "District Excellence", outOf: 600 },
  { name: "Race to Recognition", short: "Race to Recognition", outOf: 300 },
  { name: "MKCL Yearly Targets", short: "MKCL Yearly Targets", outOf: 300 },
];
const MEDAL = ["#d99a00", "#8a94a6", "#b86b3a"];

const f2 = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 16,
  padding: 22,
  boxShadow: "0 1px 2px rgba(20,20,40,.04), 0 8px 24px rgba(20,20,40,.05)",
};

export default function PortalOverviewPage() {
  const router = useRouter();
  const rows = Object.entries(REGIONAL_SCORES)
    .map(([district, s]) => ({ district, ...s }))
    .sort((a, b) => a.rank - b.rank);
  const champ = rows[0];
  const gap = rows.length > 1 ? champ.total - rows[1].total : 0;

  const go = (district: string) =>
    router.push(`/portal/regional-championship?view=marking&district=${encodeURIComponent(district)}`);

  return (
    <PortalShell title="Overview" subtitle="Where every district stands in the Regional Championship 2026">
      {/* Hero */}
      <section
        style={{
          borderRadius: 20,
          padding: "30px 32px",
          color: "#fff",
          marginBottom: 22,
          background: "radial-gradient(90% 140% at 100% 0%, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 55%), linear-gradient(120deg,#ff7a45 0%,#e8194b 100%)",
          boxShadow: "0 14px 34px rgba(232,25,75,.28)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ fontSize: 12, letterSpacing: 1.6, textTransform: "uppercase", opacity: 0.85, fontWeight: 700 }}>Regional Champion</div>
          <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: -0.8, margin: "6px 0 4px" }}>{champ.district}</div>
          <div style={{ fontSize: 15, opacity: 0.92 }}>
            {f2(champ.total)} out of 1,200 marks · leads by {f2(gap)} marks
          </div>
        </div>
        <button
          onClick={() => go(champ.district)}
          style={{ background: "#fff", color: "#e8003f", border: 0, borderRadius: 999, padding: "12px 22px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
        >
          See how {champ.district} scored →
        </button>
      </section>

      {/* Podium */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 22 }}>
        {rows.slice(0, 3).map((r, i) => (
          <div key={r.district} style={{ ...card, borderTop: `4px solid ${MEDAL[i]}`, cursor: "pointer" }} onClick={() => go(r.district)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: MEDAL[i], letterSpacing: 1 }}>RANK {r.rank}</span>
              <span style={{ fontSize: 12, color: "#8a8a97" }}>of 6</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1a1a1f", margin: "8px 0 2px" }}>{r.district}</div>
            <div style={{ fontSize: 14, color: "#555" }}>
              <strong style={{ fontSize: 20, color: "#1a1a1f" }}>{f2(r.total)}</strong> / 1,200
            </div>
          </div>
        ))}
      </section>

      {/* Leaderboard */}
      <section style={{ ...card, marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: 0, color: "#1a1a1f" }}>Leaderboard</h2>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {CRITERIA.map((c, i) => (
              <span key={c.name} style={{ fontSize: 12.5, color: "#555", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i], display: "inline-block" }} />
                {c.short} <span style={{ color: "#9a9aa8" }}>({c.outOf})</span>
              </span>
            ))}
          </div>
        </div>

        {rows.map((r) => (
          <div
            key={r.district}
            onClick={() => go(r.district)}
            style={{ display: "grid", gridTemplateColumns: "36px 120px 1fr 92px", alignItems: "center", gap: 14, padding: "12px 8px", borderTop: "1px solid #f0f0f4", cursor: "pointer", borderRadius: 8 }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#fafafc")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <span
              style={{ width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13,
                background: r.rank <= 3 ? MEDAL[r.rank - 1] : "#eceef3", color: r.rank <= 3 ? "#fff" : "#555" }}
            >
              {r.rank}
            </span>
            <span style={{ fontWeight: 700, color: "#1a1a1f" }}>{r.district}</span>
            <div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", background: "#eef0f4" }}>
              {r.summary.map((s, i) => (
                <div
                  key={s.name}
                  title={`${CRITERIA[i].short}: ${f2(s.marks)} / ${s.outOf}`}
                  style={{ width: `${(s.marks / 1200) * 100}%`, background: COLORS[i] }}
                />
              ))}
            </div>
            <span style={{ textAlign: "right", fontWeight: 800, color: "#1a1a1f" }}>{f2(r.total)}</span>
          </div>
        ))}
        <div style={{ fontSize: 12, color: "#9a9aa8", marginTop: 10 }}>Bars are drawn on the full 1,200-mark scale. Click a district for its full calculation.</div>
      </section>

      {/* Leaders per criterion */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 16 }}>
        {CRITERIA.map((c, i) => {
          const best = rows.find((r) => r.summary[i].rank === 1) || rows[0];
          return (
            <div key={c.name} style={{ ...card, borderLeft: `4px solid ${COLORS[i]}` }}>
              <div style={{ fontSize: 12, color: "#8a8a97", fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase" }}>Top in {c.short}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1a1f", margin: "6px 0 2px" }}>{best.district}</div>
              <div style={{ fontSize: 14, color: "#555" }}>
                {f2(best.summary[i].marks)} <span style={{ color: "#9a9aa8" }}>out of {c.outOf}</span>
              </div>
            </div>
          );
        })}
      </section>
    </PortalShell>
  );
}
