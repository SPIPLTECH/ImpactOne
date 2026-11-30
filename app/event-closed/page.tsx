"use client";

import { useRouter } from "next/navigation";

export default function EventClosedPage() {
  const router = useRouter();

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "linear-gradient(135deg, #f9723c 0%, #e63242 55%, #e0223a 100%)",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 24,
          padding: "36px 28px",
          maxWidth: 420,
          width: "100%",
          textAlign: "center",
          boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 800, color: "#e0223a" }}>
          impactOne<sup>™</sup>
        </div>
        <div style={{ fontSize: 12, color: "#888", marginBottom: 20 }}>By SPIPL Tech™</div>
        <p style={{ fontSize: 17, lineHeight: 1.5, color: "#222", fontWeight: 600, margin: "0 0 24px" }}>
          Thank you for your Impactful contribution, The event capturing currently closed.
        </p>
        <button
          onClick={() => router.back()}
          style={{
            background: "linear-gradient(135deg, #f9723c 0%, #e0223a 100%)",
            color: "#fff",
            border: "none",
            borderRadius: 999,
            padding: "12px 28px",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Go Back
        </button>
      </div>
    </div>
  );
}
