"use client";

import { useState } from "react";

// Comments on one approved event video / check-in photo (District-wise Events).
// Everyone sees every comment with who wrote it and when; anyone can respond under a
// comment; only the author can edit or delete their own comment or response.
// Video comments can point at a moment in the video (clicking it jumps there).

// Only the Admin is shown as "Coordinating Team"; everyone else is shown by their own role/name.
export const COORDINATING_ROLES = ["SuperAdmin"];
const MAX = 2000;

export type CReply = {
  _id: string;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorRole: string;
  message: string;
  createdAt: string;
  editedAt?: string;
};
export type CComment = CReply & {
  targetType: "event" | "checkin";
  targetId: string;
  videoTime: number | null;
  replies: CReply[];
};
export type Me = { id: string; role: string } | null;

const isCoord = (role: string) => COORDINATING_ROLES.includes(role);

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });

export function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

// "35", "1:05", "1:02:03" -> seconds; "" -> null; anything else -> undefined (invalid)
function parseTime(v: string): number | null | undefined {
  const t = v.trim();
  if (!t) return null;
  if (!/^\d{1,2}(:\d{1,2}){0,2}$/.test(t)) return undefined;
  const parts = t.split(":").map(Number);
  if (parts.slice(1).some((p) => p > 59)) return undefined;
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.message || "Something went wrong. Please try again.");
  return d;
}

const typing: React.CSSProperties = { userSelect: "text", WebkitUserSelect: "text" };
const area: React.CSSProperties = {
  ...typing,
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #dcdde3",
  borderRadius: 10,
  padding: "9px 11px",
  fontSize: 13.5,
  fontFamily: "inherit",
  color: "#222",
  background: "#fff",
  resize: "vertical",
};
const timeInput: React.CSSProperties = {
  ...typing,
  width: 84,
  border: "1px solid #dcdde3",
  borderRadius: 8,
  padding: "7px 9px",
  fontSize: 13,
  fontFamily: "inherit",
  color: "#222",
  background: "#fff",
};
const primary = (off: boolean): React.CSSProperties => ({
  border: 0,
  borderRadius: 9,
  padding: "8px 16px",
  fontSize: 13,
  fontWeight: 700,
  fontFamily: "inherit",
  cursor: off ? "not-allowed" : "pointer",
  background: off ? "#f0a5b8" : "#e8003f",
  color: "#fff",
  whiteSpace: "nowrap",
});
const ghost: React.CSSProperties = {
  border: "1px solid #dcdde3",
  borderRadius: 8,
  padding: "6px 10px",
  fontSize: 12.5,
  fontWeight: 600,
  fontFamily: "inherit",
  cursor: "pointer",
  background: "#fff",
  color: "#444",
  whiteSpace: "nowrap",
};
const link = (color: string): React.CSSProperties => ({
  border: 0,
  background: "none",
  padding: 0,
  fontSize: 12.5,
  fontWeight: 700,
  fontFamily: "inherit",
  cursor: "pointer",
  color,
});

function Avatar({ name, coord, size = 32 }: { name: string; coord: boolean; size?: number }) {
  return (
    <span
      style={{
        width: size, height: size, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 800, fontSize: size * 0.42, color: "#fff", background: coord ? "#1b6e66" : "#e8003f",
      }}
    >
      {(name || "?").charAt(0).toUpperCase()}
    </span>
  );
}

function Byline({ r, badge = true, mine = false }: { r: CReply; badge?: boolean; mine?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", lineHeight: 1.3 }}>
      <strong style={{ color: "#1a1a1f", fontSize: 13.5 }}>{r.authorName}</strong>
      {mine && (
        <span style={{ fontSize: 10.5, fontWeight: 700, color: "#fff", background: "#e8003f", padding: "2px 7px", borderRadius: 999 }}>You</span>
      )}
      {r.authorUsername && <span style={{ color: "#8a8a96", fontSize: 11.5 }}>({r.authorUsername})</span>}
      {badge && isCoord(r.authorRole) && (
        <span style={{ fontSize: 10.5, fontWeight: 700, color: "#1b6e66", background: "#dff2ef", padding: "2px 7px", borderRadius: 999 }}>
          Coordinating Team
        </span>
      )}
      <span style={{ color: "#8a8a96", fontSize: 11.5 }}>
        · {when(r.createdAt)}
        {r.editedAt ? " · edited" : ""}
      </span>
    </div>
  );
}

function Message({ children }: { children: string }) {
  return (
    <div style={{ ...typing, fontSize: 13.5, color: "#333", lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word", marginTop: 3 }}>
      {children}
    </div>
  );
}

function Counter({ err, len }: { err: string; len: number }) {
  return <span style={{ fontSize: 11.5, color: err ? "#c0002f" : "#9a9aa8" }}>{err || `${len}/${MAX}`}</span>;
}

/* ---------- Composer under the video / photo ---------- */

export function CommentComposer({
  targetType,
  targetId,
  getVideoTime,
  onPosted,
}: {
  targetType: "event" | "checkin";
  targetId: string;
  getVideoTime?: () => number | null;
  onPosted: (c: CComment) => void;
}) {
  const [text, setText] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isVideo = targetType === "event";
  const off = !text.trim() || (isVideo && !time.trim()) || busy;

  async function send() {
    if (off) return;
    const videoTime = isVideo ? parseTime(time) : null;
    if (isVideo && (videoTime === null || videoTime === undefined)) return setErr("Please add the video time, e.g. 1:25");
    setBusy(true);
    setErr("");
    try {
      const d = await call("/api/regional/comments", "POST", { targetType, targetId, message: text, videoTime });
      setText("");
      setTime("");
      onPosted(d.comment);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginBottom: 14, background: "#fff", border: "1px solid #e6e7ec", borderRadius: 12, padding: 12, boxShadow: "0 1px 3px rgba(20,20,40,.05)" }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1f", marginBottom: 6 }}>Add a comment</div>
      <textarea
        style={{ ...area, minHeight: 60 }}
        rows={2}
        maxLength={MAX}
        placeholder={isVideo ? "Write your comment on this video..." : "Write your comment on this photo..."}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {isVideo && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <span style={{ fontSize: 12.5, color: "#555", fontWeight: 600 }}>
            Video time <span style={{ color: "#e8003f" }}>*</span>
          </span>
          <input style={timeInput} placeholder="e.g. 1:25" value={time} onChange={(e) => setTime(e.target.value)} />
          {getVideoTime && (
            <button
              type="button"
              style={ghost}
              onClick={() => {
                const t = getVideoTime();
                if (t !== null) setTime(fmtTime(t));
              }}
            >
              Use current video time
            </button>
          )}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 8 }}>
        <Counter err={err} len={text.length} />
        <button style={primary(off)} disabled={off} onClick={send}>
          {busy ? "Posting..." : "Post comment"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Thread shown on the right ---------- */

function EditBox({
  initial,
  initialTime,
  withTime,
  onSave,
  onCancel,
}: {
  initial: string;
  initialTime?: number | null;
  withTime?: boolean;
  onSave: (message: string, videoTime: number | null) => Promise<void>;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial);
  const [time, setTime] = useState(initialTime != null ? fmtTime(initialTime) : "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const off = !text.trim() || (!!withTime && !time.trim()) || busy;

  async function save() {
    if (off) return;
    const t = withTime ? parseTime(time) : null;
    if (withTime && (t === null || t === undefined)) return setErr("Please add the video time, e.g. 1:25");
    setBusy(true);
    setErr("");
    try {
      await onSave(text, t ?? null);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: 6 }}>
      <textarea style={{ ...area, minHeight: 54 }} rows={2} maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)} />
      {withTime && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
          <span style={{ fontSize: 12.5, color: "#555", fontWeight: 600 }}>
            Video time <span style={{ color: "#e8003f" }}>*</span>
          </span>
          <input style={timeInput} placeholder="e.g. 1:25" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 6 }}>
        <Counter err={err} len={text.length} />
        <div style={{ display: "flex", gap: 6 }}>
          <button style={ghost} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button style={primary(off)} disabled={off} onClick={save}>
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function OwnerActions({ onEdit, onDelete, busy }: { onEdit: () => void; onDelete: () => void; busy: boolean }) {
  return (
    <>
      <button style={link("#2563eb")} onClick={onEdit} disabled={busy}>
        Edit
      </button>
      <button style={link("#c0002f")} onClick={onDelete} disabled={busy}>
        {busy ? "Deleting..." : "Delete"}
      </button>
    </>
  );
}

function ReplyItem({ c, r, me, onChange }: { c: CComment; r: CReply; me: Me; onChange: (c: CComment) => void }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const mine = !!me && me.id === r.authorId;
  const coord = isCoord(r.authorRole);
  const url = `/api/regional/comments/${c._id}/replies/${r._id}`;

  async function remove() {
    if (!window.confirm("Delete your response?")) return;
    setBusy(true);
    try {
      onChange((await call(url, "DELETE")).comment);
    } catch (e) {
      window.alert((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        display: "flex", gap: 9, padding: 9, borderRadius: 10, marginTop: 8,
        background: coord ? "#eef8f6" : "#f6f6f8", border: coord ? "1px solid #cfe9e4" : "1px solid transparent",
      }}
    >
      <Avatar name={r.authorName} coord={coord} size={28} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {coord && <div style={{ fontSize: 10.5, fontWeight: 800, color: "#1b6e66", letterSpacing: 0.4, marginBottom: 2 }}>COORDINATING TEAM RESPONSE</div>}
        <Byline r={r} badge={!coord} mine={mine} />
        {editing ? (
          <EditBox
            initial={r.message}
            onCancel={() => setEditing(false)}
            onSave={async (message) => {
              onChange((await call(url, "PATCH", { message })).comment);
              setEditing(false);
            }}
          />
        ) : (
          <>
            <Message>{r.message}</Message>
            {mine && (
              <div style={{ display: "flex", gap: 14, marginTop: 5 }}>
                <OwnerActions onEdit={() => setEditing(true)} onDelete={remove} busy={busy} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function CommentItem({
  c,
  me,
  onChange,
  onRemoved,
  onSeek,
}: {
  c: CComment;
  me: Me;
  onChange: (c: CComment) => void;
  onRemoved: (id: string) => void;
  onSeek?: (sec: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const mine = !!me && me.id === c.authorId;
  const url = `/api/regional/comments/${c._id}`;

  async function remove() {
    const extra = c.replies.length ? ` Its ${c.replies.length} response(s) will also be removed.` : "";
    if (!window.confirm(`Delete your comment?${extra}`)) return;
    setBusy(true);
    try {
      await call(url, "DELETE");
      onRemoved(c._id);
    } catch (e) {
      window.alert((e as Error).message);
      setBusy(false);
    }
  }

  async function sendReply() {
    if (!reply.trim() || busy) return;
    setBusy(true);
    setErr("");
    try {
      onChange((await call(url, "POST", { message: reply })).comment);
      setReply("");
      setReplying(false);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: "12px 0", borderTop: "1px solid #f0f0f4" }}>
      <div style={{ display: "flex", gap: 10 }}>
        <Avatar name={c.authorName} coord={isCoord(c.authorRole)} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
            <Byline r={c} mine={mine} />
          </div>

          {editing ? (
            <EditBox
              initial={c.message}
              initialTime={c.videoTime}
              withTime={c.targetType === "event"}
              onCancel={() => setEditing(false)}
              onSave={async (message, videoTime) => {
                onChange((await call(url, "PATCH", { message, videoTime })).comment);
                setEditing(false);
              }}
            />
          ) : (
            <>
              {c.videoTime != null && (
                <button
                  onClick={() => onSeek?.(c.videoTime as number)}
                  title="Play the video from this moment"
                  style={{
                    marginTop: 5, border: 0, cursor: onSeek ? "pointer" : "default", fontFamily: "inherit",
                    fontSize: 12, fontWeight: 700, color: "#fff", background: "#1a1a1f", padding: "3px 9px", borderRadius: 999,
                  }}
                >
                  ▶ {fmtTime(c.videoTime)}
                </button>
              )}
              <Message>{c.message}</Message>
              <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
                <button style={link("#e8003f")} onClick={() => setReplying((v) => !v)}>
                  {replying ? "Cancel" : "Respond"}
                </button>
                {mine && <OwnerActions onEdit={() => setEditing(true)} onDelete={remove} busy={busy && !replying} />}
              </div>
            </>
          )}

          {c.replies.map((r) => (
            <ReplyItem key={r._id} c={c} r={r} me={me} onChange={onChange} />
          ))}

          {replying && (
            <div style={{ marginTop: 8 }}>
              <textarea
                style={{ ...area, minHeight: 46 }}
                rows={2}
                maxLength={MAX}
                placeholder="Write a response..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                autoFocus
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 6 }}>
                <Counter err={err} len={reply.length} />
                <button style={primary(!reply.trim() || busy)} disabled={!reply.trim() || busy} onClick={sendReply}>
                  {busy ? "Posting..." : "Post response"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentThread({
  comments,
  me,
  onChange,
  onRemoved,
  onSeek,
}: {
  comments: CComment[];
  me: Me;
  onChange: (c: CComment) => void;
  onRemoved: (id: string) => void;
  onSeek?: (sec: number) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: 0, height: "100%" }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: "#1a1a1f", paddingBottom: 8 }}>
        Comments <span style={{ color: "#9a9aa8", fontWeight: 600 }}>({comments.length})</span>
      </div>
      {comments.length === 0 ? (
        <div style={{ fontSize: 13, color: "#9a9aa8", padding: "14px 0", borderTop: "1px solid #f0f0f4" }}>
          No comments yet.
        </div>
      ) : (
        <div style={{ overflowY: "auto", maxHeight: 380, paddingRight: 4 }}>
          {comments.map((c) => (
            <CommentItem key={c._id} c={c} me={me} onChange={onChange} onRemoved={onRemoved} onSeek={onSeek} />
          ))}
        </div>
      )}
    </div>
  );
}
