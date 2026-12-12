"use client";

import { useEffect, useRef, useState } from "react";
import RegionalChampionshipMethod from "@/components/RegionalChampionshipMethod";
import DistrictPointsView from "@/components/DistrictPointsView";
import DistrictEventsView from "@/components/DistrictEventsView";

const BG = "#f4f5f7";

// "Regional Championship" tab: two options inside it.
// The page title bar, this option row, and (in District-wise Events) the district /
// event filters all stay pinned to the top while the list scrolls.
export default function RegionalChampionshipHub() {
  const [view, setView] = useState<"points" | "marking" | "events">("points");
  const [topH, setTopH] = useState(0); // height of the pinned page title bar
  const [rowH, setRowH] = useState(0); // height of this option row
  const [startDistrict, setStartDistrict] = useState("");
  const rowRef = useRef<HTMLDivElement>(null);

  // Deep link, e.g. /portal/regional-championship?view=marking&district=Nagpur
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get("view");
    if (v === "points" || v === "marking" || v === "events") setView(v);
    const d = q.get("district");
    if (d) setStartDistrict(d);
  }, []);

  useEffect(() => {
    const topbar = document.querySelector<HTMLElement>(".admin-topbar");
    const main = document.querySelector<HTMLElement>(".admin-main");
    if (!topbar) return;

    // Pin the shared title bar ("Regional Championship — Nagpur") to the top of the scroll area.
    const prev = topbar.getAttribute("style");
    const pad = main ? parseFloat(getComputedStyle(main).paddingTop) || 0 : 0;
    topbar.style.position = "sticky";
    topbar.style.top = "0px";
    topbar.style.zIndex = "30";
    topbar.style.background = BG;
    // Remove the scroll area's top padding (so nothing can show above the pinned bar)
    // and give the same space to the bar itself.
    const prevMainStyle = main ? main.getAttribute("style") : null;
    if (main) main.style.paddingTop = "0px";
    topbar.style.paddingTop = `${pad}px`;
    topbar.style.paddingBottom = "12px";
    topbar.style.marginBottom = "8px";

    const measure = () => {
      setTopH(topbar.offsetHeight + 8);
      setRowH(rowRef.current ? rowRef.current.offsetHeight : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 300); // title may grow once the district name loads
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(t);
      if (main) {
        if (prevMainStyle === null) main.removeAttribute("style");
        else main.setAttribute("style", prevMainStyle);
      }
      if (prev === null) topbar.removeAttribute("style");
      else topbar.setAttribute("style", prev);
    };
  }, []);

  return (
    <div>
      <div ref={rowRef} style={{ position: "sticky", top: topH - 8, zIndex: 20, background: BG, padding: "4px 0 14px" }}>
        {/* One tab bar with a light-red background; the selected tab is solid red */}
        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            gap: 6,
            padding: 6,
            background: "#ffe3ea",
            borderRadius: 14,
            border: "1px solid #ffc9d6",
          }}
        >
          {([
            ["points", "How Points Work"],
            ["marking", "District-wise Points and Marking"],
            ["events", "District-wise Events"],
          ] as const).map(([k, label]) => {
            const on = view === k;
            return (
              <button
                key={k}
                onClick={() => setView(k)}
                style={{
                  border: 0,
                  cursor: "pointer",
                  padding: "10px 20px",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "inherit",
                  background: on ? "#e8003f" : "transparent",
                  color: on ? "#fff" : "#8a1233",
                  boxShadow: on ? "0 4px 12px rgba(232,0,63,.35)" : "none",
                  transition: "background .15s, color .15s",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      {view === "points" && <RegionalChampionshipMethod />}
      {view === "marking" && <DistrictPointsView stickyTop={topH - 8 + rowH} initialDistrict={startDistrict} />}
      {view === "events" && <DistrictEventsView stickyTop={topH - 8 + rowH} />}
    </div>
  );
}