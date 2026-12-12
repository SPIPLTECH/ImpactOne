"use client";

import { useEffect, useState } from "react";

// Pins the shell's title bar (.admin-topbar) to the top of the scroll area (.admin-main)
// and returns its height, so content below can stick right under it.
export default function usePinnedTopbar(bg = "#f4f5f7") {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const topbar = document.querySelector<HTMLElement>(".admin-topbar");
    const main = document.querySelector<HTMLElement>(".admin-main");
    if (!topbar) return;

    const prevTop = topbar.getAttribute("style");
    const prevMain = main ? main.getAttribute("style") : null;
    const pad = main ? parseFloat(getComputedStyle(main).paddingTop) || 0 : 0;
    topbar.style.position = "sticky";
    topbar.style.top = "0px";
    topbar.style.zIndex = "30";
    topbar.style.background = bg;
    // Move the scroll area's top padding onto the bar so nothing shows above it.
    if (main) main.style.paddingTop = "0px";
    topbar.style.paddingTop = `${pad}px`;
    topbar.style.paddingBottom = "12px";
    topbar.style.marginBottom = "8px";

    const measure = () => setHeight(topbar.offsetHeight);
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 300);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(t);
      if (main) {
        if (prevMain === null) main.removeAttribute("style");
        else main.setAttribute("style", prevMain);
      }
      if (prevTop === null) topbar.removeAttribute("style");
      else topbar.setAttribute("style", prevTop);
    };
  }, [bg]);

  return height;
}
