"use client";

import { useEffect, useState } from "react";
import { useWebSocket } from "@/context/WebSocketContext";

export default function Topbar() {
  const { status } = useWebSocket();
  const [utc, setUtc] = useState<string>("");

  useEffect(() => {
    const tick = () =>
      setUtc(new Date().toISOString().replace(/\.\d{3}Z$/, "Z"));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const isLive = status === "connected";

  return (
    <header
      style={{
        height: "48px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 var(--space-12)",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg-base)",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          fontWeight: 500,
          letterSpacing: "0.2em",
          color: "var(--text-primary)",
          textTransform: "uppercase",
        }}
      >
        Live Data Observatory
      </span>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-4)",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            background: isLive ? "var(--accent)" : "var(--text-muted)",
            animation: isLive
              ? "pulse-dot 1.5s ease-in-out infinite"
              : "none",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "9px",
            fontWeight: 400,
            letterSpacing: "0.2em",
            color: isLive ? "var(--accent)" : "var(--text-muted)",
            textTransform: "uppercase",
          }}
        >
          {isLive ? "Live" : "Offline"}
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--text-muted)",
            letterSpacing: "0.05em",
            marginLeft: "var(--space-2)",
          }}
        >
          UTC {utc}
        </span>
      </div>
    </header>
  );
}
