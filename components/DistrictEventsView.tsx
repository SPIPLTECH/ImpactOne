"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const DISTRICTS = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];
const PAGE = 12;
// Faint text on every video/photo showing the DISTRICT it belongs to (e.g. "Gadchiroli").
// Set to false to hide it.
const SHOW_VIEWER_WATERMARK = true;
// Dropdown list items: dark text on white (the select itself has white text on a gradient).
const OPT: React.CSSProperties = { color: "#222", background: "#fff" };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = any;

const media = (type: "checkin" | "event", id: string) =>
  `/api/regional/media?type=${type}&id=${id}`;

/**
 * View-only media frame. Deterrents (a browser cannot truly block screen
 * recording): no download button / right-click / drag / PiP, media is streamed
 * through an authenticated proxy (real file URL is never exposed), a viewer
 * watermark is drawn on top, and media goes black when the tab/window loses focus.
 */
function Frame({ children, viewer, hidden }: { children: React.ReactNode; viewer: string; hidden: boolean }) {
  const tiles = Array.from({ length: 6 });
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 360, background: "#000", borderRadius: 8, overflow: "hidden" }}>
      <div style={{ visibility: hidden ? "hidden" : "visible" }}>{children}</div>
      {hidden && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: 13, padding: 12, textAlign: "center" }}>
          Hidden while this window is not in focus
        </div>
      )}
      {SHOW_VIEWER_WATERMARK && <div
        style={{
          position: "absolute", inset: 0, pointerEvents: "none", display: "flex", flexWrap: "wrap",
          alignContent: "space-around", justifyContent: "space-around", overflow: "hidden",
        }}
      >
        {tiles.map((_, i) => (
          <span key={i} style={{ color: "rgba(255,255,255,0.28)", fontSize: 12, fontWeight: 700, transform: "rotate(-25deg)", whiteSpace: "nowrap", textShadow: "0 0 2px rgba(0,0,0,.6)" }}>
            {viewer}
          </span>
        ))}
      </div>}
    </div>
  );
}

function StatusBadge() {
  return (
    <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: "#e3f7e8", color: "#1e7d34" }}>
      Approved
    </span>
  );
}

export default function DistrictEventsView({ stickyTop = 0 }: { stickyTop?: number }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [district, setDistrict] = useState("");
  const [tab, setTab] = useState<"checkins" | "events">("events");
  const [checkins, setCheckins] = useState<AnyRow[]>([]);
  const [events, setEvents] = useState<AnyRow[]>([]);
  const [eventType, setEventType] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [blurred, setBlurred] = useState(false);

  // Anti-capture deterrents (best effort - a browser cannot truly block OS screenshots)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hideFor = (ms: number) => {
      setBlurred(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setBlurred(document.hidden || !document.hasFocus()), ms);
    };
    const lose = () => setBlurred(true);
    const gain = () => setBlurred(document.hidden);
    const vis = () => setBlurred(document.hidden);
    const keys = (e: KeyboardEvent) => {
      const k = (e.key || "").toLowerCase();
      // Print Screen, Win key (Win+Shift+S / Win+G / Win+Alt+R), Cmd+Shift+3/4/5
      if (k === "printscreen" || k === "meta" || k === "os" || e.metaKey) {
        hideFor(3000);
        try { navigator.clipboard?.writeText(""); } catch {}
      }
      if ((e.ctrlKey || e.metaKey) && ["s", "p", "u"].includes(k)) e.preventDefault();
    };
    window.addEventListener("blur", lose);
    window.addEventListener("focus", gain);
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("keydown", keys, true);
    window.addEventListener("keyup", keys, true);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("blur", lose);
      window.removeEventListener("focus", gain);
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("keydown", keys, true);
      window.removeEventListener("keyup", keys, true);
    };
  }, []);

  // Pause any playing video the moment media is hidden
  useEffect(() => {
    if (blurred) root.current?.querySelectorAll("video").forEach((v) => v.pause());
  }, [blurred]);

  useEffect(() => {
    if (!district) return;
    setLoading(true);
    setError("");
    setShown(PAGE);
    fetch(`/api/regional/events?district=${encodeURIComponent(district)}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/admin/login");
          throw new Error("unauth");
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        setCheckins(data.checkins || []);
        setEvents(data.events || []);
      })
      .catch((e) => e.message !== "unauth" && setError(e.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, [district, router]);

  const types = Array.from(new Set(events.map((e) => e.eventType)));
  const evList = eventType ? events.filter((e) => e.eventType === eventType) : events;
  const list = tab === "checkins" ? checkins : evList;

  const preventer = (e: React.SyntheticEvent) => e.preventDefault();

  return (
    <div
      ref={root}
      onContextMenu={preventer}
      onDragStart={preventer}
      onCopy={preventer}
      style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
    >
      <style>{`@media print { .no-print-media { display: none !important; } }`}</style>

      <div style={{ position: "sticky", top: stickyTop, zIndex: 15, background: "#f4f5f7", paddingTop: 4 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        {DISTRICTS.map((d) => (
          <button
            key={d}
            className="btn-mini"
            style={{ background: district === d ? "#e8003f" : "#eee", color: district === d ? "#fff" : "#333" }}
            onClick={() => { setDistrict(d); setEventType(""); }}
          >
            {d}
          </button>
        ))}
      </div>

      {district && (
        <>
          <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
            {(["events", "checkins"] as const).map((t) => (
              <button
                key={t}
                className="btn-mini"
                style={{ background: tab === t ? "#e8003f" : "#eee", color: tab === t ? "#fff" : "#333" }}
                onClick={() => { setTab(t); setShown(PAGE); }}
              >
                {t === "events" ? `Event Videos (${events.length})` : `Check-ins (${checkins.length})`}
              </button>
            ))}
            {tab === "events" && (
              <select className="select-field" style={{ maxWidth: 220 }} value={eventType} onChange={(e) => { setEventType(e.target.value); setShown(PAGE); }}>
                <option value="" style={OPT}>All Event Types</option>
                {types.map((t) => <option key={t} value={t} style={OPT}>{t}</option>)}
              </select>
            )}
          </div>

          <div style={{ fontSize: 12.5, color: "#888", marginBottom: 12 }}>
            View only · Showing DCU-approved records · Downloading and recording are not permitted.
          </div>
        </>
      )}
      </div>

      {!district && <div className="empty-note">Choose a district to view its approved check-ins and event videos.</div>}

      {district && (
        <>

          {loading && <div className="empty-note">Loading...</div>}
          {error && <div className="error-text">{error}</div>}
          {!loading && !error && list.length === 0 && (
            <div className="empty-note">No approved {tab === "checkins" ? "check-ins" : "event submissions"} yet.</div>
          )}

          {!loading && !error && list.slice(0, shown).map((r) => (
            <div key={r._id} className="admin-panel-block no-print-media" style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <strong>{r.alcUser?.fullName || r.alcUser?.username}</strong>{" "}
                  <span style={{ color: "#888" }}>({r.instituteName})</span>
                  <div style={{ fontSize: 12.5, color: "#888" }}>
                    {tab === "events" && (
                      <>
                        {r.eventType}
                        {r.classOfStudents ? ` · ${r.classOfStudents}` : ""}
                        {r.specifyEvent ? ` (${r.specifyEvent})` : ""} · Present: {r.presentCount} ·{" "}
                      </>
                    )}
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                </div>
                <StatusBadge />
              </div>
              <div style={{ marginTop: 10 }}>
                {tab === "events" ? (
                  r.hasVideo ? (
                    <Frame viewer={district} hidden={blurred}>
                      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                      <video
                        src={media("event", r._id)}
                        controls
                        preload="none"
                        playsInline
                        controlsList="nodownload noremoteplayback noplaybackrate"
                        disablePictureInPicture
                        disableRemotePlayback
                        onContextMenu={preventer}
                        style={{ width: "100%", display: "block" }}
                      />
                    </Frame>
                  ) : (
                    <div style={{ fontSize: 12.5, color: "#c0392b" }}>No video found on this submission.</div>
                  )
                ) : r.hasPhoto ? (
                  <Frame viewer={district} hidden={blurred}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={media("checkin", r._id)}
                      alt="Check-in"
                      draggable={false}
                      onContextMenu={preventer}
                      style={{ width: "100%", display: "block", pointerEvents: "none" }}
                    />
                  </Frame>
                ) : (
                  <div style={{ fontSize: 12.5, color: "#c0392b" }}>No photo found on this check-in.</div>
                )}
              </div>
            </div>
          ))}

          {!loading && list.length > shown && (
            <button className="btn-mini" onClick={() => setShown((s) => s + PAGE)}>
              Load more ({list.length - shown} remaining)
            </button>
          )}
        </>
      )}
    </div>
  );
}
