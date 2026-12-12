"use client";

// Three bouncing dots with an optional label underneath.
export default function LoadingDots({ label, color = "#e8003f" }: { label?: string; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }} role="status" aria-live="polite">
      <style>{`
        @keyframes io-dot { 0%, 80%, 100% { transform: scale(.55); opacity: .35 } 40% { transform: scale(1); opacity: 1 } }
        .io-dots span { width: 11px; height: 11px; border-radius: 50%; display: inline-block; animation: io-dot 1.2s infinite ease-in-out both }
        .io-dots span:nth-child(2) { animation-delay: .16s }
        .io-dots span:nth-child(3) { animation-delay: .32s }
      `}</style>
      <div className="io-dots" style={{ display: "flex", gap: 7 }}>
        <span style={{ background: color }} />
        <span style={{ background: color }} />
        <span style={{ background: color }} />
      </div>
      {label && <div style={{ fontSize: 13.5, color: "#7b7b88" }}>{label}</div>}
    </div>
  );
}
