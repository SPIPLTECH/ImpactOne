"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, ChevronDown, GraduationCap, Image as ImageIcon, Lock, MapPin, Users, Video } from "lucide-react";
import LoadingDots from "@/components/LoadingDots";
import { CommentComposer, CommentThread, type CComment, type Me } from "@/components/MediaComments";

const DISTRICTS = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];
const PAGE = 12;
const COMMENTS_REFRESH_MS = 20000;
// Faint text on every video/photo showing the DISTRICT it belongs to (e.g. "Gadchiroli").
// Set to false to hide it.
const SHOW_VIEWER_WATERMARK = true;
const RED = "#e8003f";
const BG = "#f4f5f7";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = any;

const media = (type: "checkin" | "event", id: string) => `/api/regional/media?type=${type}&id=${id}`;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });

const CSS = `
.dev-panel{background:#fff;border:1px solid #ececf1;border-radius:16px;padding:14px 16px;box-shadow:0 1px 2px rgba(20,20,40,.04),0 6px 18px rgba(20,20,40,.05)}
.dev-label{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8a8a96;margin-right:4px;white-space:nowrap}
.dev-track{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;background:#f1f2f5;border-radius:12px}
.dev-pill{border:0;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:700;color:#4a4a55;background:transparent;padding:8px 16px;border-radius:9px;
  display:inline-flex;align-items:center;gap:7px;transition:background .15s,color .15s,box-shadow .15s;white-space:nowrap}
.dev-pill:hover{color:#1a1a1f;background:rgba(255,255,255,.7)}
.dev-pill.on{background:${RED};color:#fff;box-shadow:0 4px 12px rgba(232,0,63,.28)}
.dev-pill.on.light{background:#fff;color:${RED};box-shadow:0 1px 4px rgba(20,20,40,.12)}
.dev-count{font-size:11.5px;font-weight:800;padding:1px 7px;border-radius:999px;background:rgba(0,0,0,.07)}
.dev-pill.on .dev-count{background:rgba(232,0,63,.1)}
.dev-select{appearance:none;-webkit-appearance:none;font-family:inherit;font-size:13.5px;font-weight:600;color:#1a1a1f;background:#fff;
  border:1px solid #dcdde3;border-radius:10px;padding:9px 36px 9px 12px;min-width:210px;cursor:pointer;outline:none}
.dev-select:focus{border-color:${RED};box-shadow:0 0 0 3px rgba(232,0,63,.12)}
.dev-card{background:#fff;border:1px solid #ececf1;border-radius:16px;padding:18px 20px;margin-bottom:16px;box-shadow:0 1px 2px rgba(20,20,40,.04),0 6px 18px rgba(20,20,40,.05)}
.dev-chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#4a4a55;background:#f4f5f7;padding:4px 10px;border-radius:999px;white-space:nowrap}
.dev-chip.type{background:#ffe9ee;color:#b0002f}
.dev-body{display:grid;grid-template-columns:minmax(260px,400px) 1fr;gap:20px;margin-top:16px}
.dev-side{background:#fafafc;border:1px solid #f0f0f4;border-radius:14px;padding:14px 16px;min-width:0}
.dev-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#7b7b88;font-size:14px;padding:44px 16px;background:#fff;border:1px dashed #dcdde3;border-radius:16px}
.dev-more{display:block;margin:6px auto 0;border:1px solid #dcdde3;background:#fff;color:#1a1a1f;font-family:inherit;font-size:13.5px;font-weight:700;padding:10px 22px;border-radius:999px;cursor:pointer}
.dev-more:hover{border-color:${RED};color:${RED}}
@media (max-width:900px){ .dev-body{grid-template-columns:1fr} }
@media print { .no-print-media { display: none !important; } }
`;

/**
 * View-only media frame. Deterrents (a browser cannot truly block screen
 * recording): no download button / right-click / drag / PiP, media is streamed
 * through an authenticated proxy (real file URL is never exposed), a watermark
 * is drawn on top, and media goes black when the tab/window loses focus.
 */
function Frame({ children, viewer, hidden }: { children: React.ReactNode; viewer: string; hidden: boolean }) {
  const tiles = Array.from({ length: 6 });
  return (
    <div style={{ position: "relative", width: "100%", background: "#0d0d10", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 14px rgba(20,20,40,.14)" }}>
      <div style={{ visibility: hidden ? "hidden" : "visible" }}>{children}</div>
      {hidden && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "center", justifyContent: "center", color: "#9a9aa8", fontSize: 13, padding: 12, textAlign: "center" }}>
          <Lock size={18} />
          Hidden while this window is not in focus
        </div>
      )}
      {SHOW_VIEWER_WATERMARK && (
        <div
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
        </div>
      )}
    </div>
  );
}

function NoMedia({ text }: { text: string }) {
  return (
    <div style={{ borderRadius: 12, background: "#f4f5f7", color: "#8a8a96", fontSize: 13, padding: "36px 12px", textAlign: "center" }}>{text}</div>
  );
}

const preventer = (e: React.SyntheticEvent) => e.preventDefault();

// One approved record: media + "Add a comment" on the left, the comment thread on the right.
function RecordCard({
  r,
  kind,
  district,
  blurred,
  comments,
  me,
  onUpsert,
  onRemoved,
}: {
  r: AnyRow;
  kind: "event" | "checkin";
  district: string;
  blurred: boolean;
  comments: CComment[];
  me: Me;
  onUpsert: (c: CComment) => void;
  onRemoved: (id: string) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const hasMedia = kind === "event" ? r.hasVideo : r.hasPhoto;
  const name = r.alcUser?.fullName || r.alcUser?.username || "ALC";

  const getVideoTime = () => (video.current ? video.current.currentTime : null);
  // Jump to the moment a comment refers to (loads the video first if needed).
  const seek = (sec: number) => {
    const v = video.current;
    if (!v) return;
    v.scrollIntoView({ behavior: "smooth", block: "center" });
    const go = () => {
      v.currentTime = Math.min(sec, Number.isFinite(v.duration) ? v.duration : sec);
      if (!document.hidden && document.hasFocus()) v.play().catch(() => {});
    };
    if (v.readyState >= 1) go();
    else {
      v.preload = "metadata";
      v.addEventListener("loadedmetadata", go, { once: true });
      v.load();
    }
  };

  return (
    <div className="dev-card no-print-media">
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span
          style={{
            width: 42, height: 42, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: 17, color: "#fff", background: "linear-gradient(135deg,#ff7a45,#e8194b)",
          }}
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#1a1a1f", lineHeight: 1.25 }}>{name}</span>
                {r.alcCode && (
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#3b3b46", background: "#eef0f4", border: "1px solid #e0e2e8", padding: "2px 9px", borderRadius: 7, letterSpacing: 0.3 }}>
                    ALC {r.alcCode}
                  </span>
                )}
              </div>
              {r.instituteName && (
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "#6b6b78", marginTop: 2 }}>
                  <MapPin size={13} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{r.instituteName}</span>
                </div>
              )}
            </div>
            <span
              style={{
                display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0, padding: "5px 11px", borderRadius: 999,
                fontSize: 12, fontWeight: 700, background: "#e3f7e8", color: "#1e7d34",
              }}
            >
              <CheckCircle2 size={14} /> Approved
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {kind === "event" && r.eventType && (
              <span className="dev-chip type">
                <Video size={13} /> {r.eventType}
                {r.specifyEvent ? ` · ${r.specifyEvent}` : ""}
              </span>
            )}
            {kind === "event" && r.classOfStudents && (
              <span className="dev-chip">
                <GraduationCap size={13} /> {r.classOfStudents}
              </span>
            )}
            {kind === "event" && r.presentCount != null && (
              <span className="dev-chip">
                <Users size={13} /> Present: {r.presentCount}
              </span>
            )}
            <span className="dev-chip">
              <CalendarDays size={13} /> {when(r.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="dev-body">
        <div style={{ minWidth: 0 }}>
          {kind === "event" ? (
            r.hasVideo ? (
              <Frame viewer={district} hidden={blurred}>
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                  ref={video}
                  src={media("event", r._id)}
                  controls
                  preload="none"
                  playsInline
                  controlsList="nodownload noremoteplayback noplaybackrate"
                  disablePictureInPicture
                  disableRemotePlayback
                  onContextMenu={preventer}
                  style={{ width: "100%", display: "block", aspectRatio: "16 / 9", background: "#0d0d10" }}
                />
              </Frame>
            ) : (
              <NoMedia text="No video found on this submission." />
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
            <NoMedia text="No photo found on this check-in." />
          )}
        </div>

        <div className="dev-side">
          <CommentComposer
            targetType={kind}
            targetId={r._id}
            getVideoTime={kind === "event" && hasMedia ? getVideoTime : undefined}
            onPosted={onUpsert}
          />
          <CommentThread
            comments={comments}
            me={me}
            onChange={onUpsert}
            onRemoved={onRemoved}
            onSeek={kind === "event" && hasMedia ? seek : undefined}
          />
        </div>
      </div>
    </div>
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
  const [me, setMe] = useState<Me>(null);
  const [comments, setComments] = useState<CComment[]>([]);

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

  // Who is signed in (only the author sees Edit / Delete on a comment)
  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.user?.id && setMe({ id: d.user.id, role: d.user.role }))
      .catch(() => {});
  }, []);

  // Comments for this district: load now, then refresh quietly so new ones appear on their own.
  useEffect(() => {
    if (!district) return;
    let alive = true;
    setComments([]);
    const load = () =>
      fetch(`/api/regional/comments?district=${encodeURIComponent(district)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (alive && d?.comments) setComments(d.comments);
        })
        .catch(() => {});
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, COMMENTS_REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [district]);

  const byTarget = useMemo(() => {
    const m: Record<string, CComment[]> = {};
    for (const c of comments) (m[c.targetId] ||= []).push(c);
    return m;
  }, [comments]);
  const upsert = useCallback(
    (c: CComment) => setComments((list) => (list.some((x) => x._id === c._id) ? list.map((x) => (x._id === c._id ? c : x)) : [...list, c])),
    []
  );
  const removeComment = useCallback((id: string) => setComments((list) => list.filter((x) => x._id !== id)), []);

  const types = Array.from(new Set(events.map((e) => e.eventType))).filter(Boolean);
  const evList = eventType ? events.filter((e) => e.eventType === eventType) : events;
  const list = tab === "checkins" ? checkins : evList;

  return (
    <div
      ref={root}
      onContextMenu={preventer}
      onDragStart={preventer}
      onCopy={preventer}
      style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
    >
      <style>{CSS}</style>

      {/* Filters, pinned under the page title */}
      <div style={{ position: "sticky", top: stickyTop, zIndex: 15, background: BG, padding: "0 12px 14px", margin: "0 -12px" }}>
        <div className="dev-panel">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="dev-label">District</span>
            <div className="dev-track">
              {DISTRICTS.map((d) => (
                <button
                  key={d}
                  className={"dev-pill" + (district === d ? " on" : "")}
                  onClick={() => {
                    setDistrict(d);
                    setEventType("");
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {district && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 12, paddingTop: 12, borderTop: "1px solid #f0f0f4" }}>
              <span className="dev-label">Show</span>
              <div className="dev-track">
                {(["events", "checkins"] as const).map((t) => (
                  <button
                    key={t}
                    className={"dev-pill light" + (tab === t ? " on" : "")}
                    onClick={() => {
                      setTab(t);
                      setShown(PAGE);
                    }}
                  >
                    {t === "events" ? <Video size={15} /> : <ImageIcon size={15} />}
                    {t === "events" ? "Event Videos" : "Check-ins"}
                    <span className="dev-count">{t === "events" ? events.length : checkins.length}</span>
                  </button>
                ))}
              </div>

              {tab === "events" && types.length > 0 && (
                <div style={{ position: "relative" }}>
                  <select
                    className="dev-select"
                    value={eventType}
                    onChange={(e) => {
                      setEventType(e.target.value);
                      setShown(PAGE);
                    }}
                  >
                    <option value="">All event types</option>
                    {types.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#6b6b78" }} />
                </div>
              )}

              <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#8a8a96" }}>
                <Lock size={13} /> View only · approved records · download disabled
              </span>
            </div>
          )}
        </div>
      </div>

      {!district && (
        <div className="dev-empty">
          <MapPin size={26} color={RED} />
          <strong style={{ color: "#1a1a1f", fontSize: 15 }}>Choose a district</strong>
          Its approved event videos and check-ins will appear here, with comments.
        </div>
      )}

      {district && (
        <>
          {loading && (
            <div className="dev-empty">
              <LoadingDots label={`Loading ${district} events`} />
            </div>
          )}
          {!loading && error && (
            <div className="dev-empty" style={{ color: "#c0002f" }}>
              {error}
            </div>
          )}
          {!loading && !error && list.length === 0 && (
            <div className="dev-empty">No approved {tab === "checkins" ? "check-ins" : "event videos"} yet.</div>
          )}

          {!loading &&
            !error &&
            list.slice(0, shown).map((r) => (
              <RecordCard
                key={r._id}
                r={r}
                kind={tab === "events" ? "event" : "checkin"}
                district={district}
                blurred={blurred}
                comments={byTarget[r._id] || []}
                me={me}
                onUpsert={upsert}
                onRemoved={removeComment}
              />
            ))}

          {!loading && !error && list.length > shown && (
            <button className="dev-more" onClick={() => setShown((s) => s + PAGE)}>
              Load more · {list.length - shown} remaining
            </button>
          )}
        </>
      )}
    </div>
  );
}
