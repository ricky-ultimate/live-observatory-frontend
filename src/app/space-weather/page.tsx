"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFeedFetch } from "@/hooks/useFeedFetch";
import { useWSFeed } from "@/hooks/useWSFeed";
import SectionHeader from "@/components/ui/SectionHeader";
import FeedState from "@/components/ui/FeedState";
import { formatNumber } from "@/utils/format";
import type {
  FeedEvent,
  NormalizedSolarWind,
  NormalizedKpIndex,
  NormalizedSpaceWeatherAlert,
} from "@/types/feeds";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const kpColor = (kp: number): string => {
  if (kp >= 9) return "var(--red)";
  if (kp >= 7) return "var(--orange)";
  if (kp >= 5) return "var(--yellow)";
  return "var(--accent)";
};

const alertLevelColor = (kp: number | null): string => {
  if (kp === null) return "var(--text-muted)";
  return kpColor(kp);
};

// ─── Solar Wind Chart ─────────────────────────────────────────────────────────

function SolarWindChart({ readings }: { readings: NormalizedSolarWind[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const speeds = useMemo(
    () =>
      readings
        .filter((r) => r.speed !== null)
        .map((r) => ({ t: new Date(r.recordedAt).getTime(), v: r.speed as number }))
        .sort((a, b) => a.t - b.t),
    [readings]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || speeds.length < 2) return;

    const dpr = window.devicePixelRatio ?? 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const PAD = 0;

    const values = speeds.map((s) => s.v);
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const range = maxV - minV || 1;

    const minT = speeds[0].t;
    const maxT = speeds[speeds.length - 1].t;
    const tRange = maxT - minT || 1;

    const toX = (t: number) => PAD + ((t - minT) / tRange) * (W - PAD * 2);
    const toY = (v: number) => H - PAD - ((v - minV) / range) * (H - PAD * 2);

    ctx.clearRect(0, 0, W, H);

    ctx.beginPath();
    ctx.strokeStyle = "var(--accent)";
    ctx.lineWidth = 1;

    speeds.forEach(({ t, v }, i) => {
      const x = toX(t);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();

    // min/max labels
    ctx.font = `9px "IBM Plex Mono", monospace`;
    ctx.fillStyle = "var(--text-muted)";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.round(maxV)} km/s`, W, 10);
    ctx.fillText(`${Math.round(minV)} km/s`, W, H - 2);
  }, [speeds]);

  if (speeds.length < 2) return <FeedState state="empty" />;

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "80px",
        display: "block",
      }}
    />
  );
}

// ─── Solar Wind Stat Row ──────────────────────────────────────────────────────

function StatItem({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "9px",
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.2em",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "22px",
          fontWeight: 400,
          color: "var(--text-primary)",
          lineHeight: 1,
        }}
      >
        {value}
        {unit && (
          <span
            style={{
              fontSize: "11px",
              color: "var(--text-secondary)",
              marginLeft: "4px",
            }}
          >
            {unit}
          </span>
        )}
      </span>
    </div>
  );
}

function SolarWindSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedSolarWind>[]>(
    "/api/feeds/space-weather/solar-wind?hours=1"
  );
  const { incoming, flashIds: _ } = useWSFeed<NormalizedSolarWind>(
    "space_weather/solar_wind"
  );

  const readings = useMemo<NormalizedSolarWind[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems].filter((r) => {
      if (seen.has(r.externalId)) return false;
      seen.add(r.externalId);
      return true;
    });
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;
  if (!readings.length) return <FeedState state="empty" />;

  const latest = readings.sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  )[0];

  return (
    <div>
      <SolarWindChart readings={readings} />

      <div
        style={{
          display: "flex",
          gap: "var(--space-12)",
          marginTop: "var(--space-6)",
          paddingTop: "var(--space-6)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <StatItem
          label="Speed"
          value={latest.speed !== null ? Math.round(latest.speed).toString() : "—"}
          unit="km/s"
        />
        <StatItem
          label="Density"
          value={latest.density !== null ? latest.density.toFixed(1) : "—"}
          unit="/cm³"
        />
        <StatItem
          label="Temp"
          value={
            latest.temperature !== null
              ? formatNumber(Math.round(latest.temperature))
              : "—"
          }
          unit="K"
        />
      </div>
    </div>
  );
}

// ─── Kp Index ─────────────────────────────────────────────────────────────────

function KpBar({ kp }: { kp: number }) {
  const color = kpColor(kp);
  const pct = Math.min((kp / 9) * 100, 100);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-6)",
      }}
    >
      <div style={{ flex: 1 }}>
        <div
          style={{
            width: "100%",
            height: "8px",
            background: "var(--border)",
            position: "relative",
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              background: color,
              transition: "width 300ms ease",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "var(--space-1)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--text-muted)",
            }}
          >
            0
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--text-muted)",
            }}
          >
            9
          </span>
        </div>
      </div>

      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "32px",
          fontWeight: 400,
          color,
          lineHeight: 1,
          flexShrink: 0,
          minWidth: "60px",
        }}
      >
        {kp.toFixed(1)}
      </span>
    </div>
  );
}

function KpReadingsTable({ readings }: { readings: NormalizedKpIndex[] }) {
  const last8 = readings
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
    .slice(0, 8);

  return (
    <div
      style={{
        display: "flex",
        gap: "var(--space-6)",
        marginTop: "var(--space-6)",
        paddingTop: "var(--space-6)",
        borderTop: "1px solid var(--border)",
        flexWrap: "wrap",
      }}
    >
      {last8.map((r) => (
        <div
          key={r.externalId}
          style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--text-muted)",
            }}
          >
            {r.timeTag.slice(11, 16)}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "13px",
              color: r.kp !== null ? kpColor(r.kp) : "var(--text-muted)",
            }}
          >
            {r.kp !== null ? r.kp.toFixed(1) : "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

function KpSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedKpIndex>[]>(
    "/api/feeds/space-weather/kp?hours=24"
  );
  const { incoming } = useWSFeed<NormalizedKpIndex>("space_weather/kp_index");

  const readings = useMemo<NormalizedKpIndex[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems].filter((r) => {
      if (seen.has(r.externalId)) return false;
      seen.add(r.externalId);
      return true;
    });
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;
  if (!readings.length) return <FeedState state="empty" />;

  const latest = readings.sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  )[0];

  const currentKp = latest.kp ?? 0;

  return (
    <div>
      <KpBar kp={currentKp} />
      <KpReadingsTable readings={readings} />
    </div>
  );
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

function AlertItem({ alert }: { alert: NormalizedSpaceWeatherAlert }) {
  const lines = alert.message.split("\n").filter(Boolean);
  const headline = lines[0] ?? "";
  const body = lines.slice(1).join("\n").trim();

  return (
    <div
      style={{
        paddingBottom: "var(--space-6)",
        marginBottom: "var(--space-6)",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--text-muted)",
          marginBottom: "var(--space-2)",
        }}
      >
        {new Date(alert.recordedAt).toISOString()}
      </div>

      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--text-primary)",
          marginBottom: "var(--space-2)",
        }}
      >
        {headline}
      </div>

      {body && (
        <details>
          <summary
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "var(--accent)",
              cursor: "pointer",
              listStyle: "none",
              userSelect: "none",
            }}
          >
            [+ MORE]
          </summary>
          <p
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "12px",
              color: "var(--text-secondary)",
              lineHeight: 1.6,
              marginTop: "var(--space-2)",
              whiteSpace: "pre-wrap",
            }}
          >
            {body}
          </p>
        </details>
      )}
    </div>
  );
}

function AlertsSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedSpaceWeatherAlert>[]>(
    "/api/feeds/space-weather/alerts"
  );
  const { incoming } = useWSFeed<NormalizedSpaceWeatherAlert>(
    "space_weather/alert"
  );

  const alerts = useMemo<NormalizedSpaceWeatherAlert[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems].filter((a) => {
      if (seen.has(a.externalId)) return false;
      seen.add(a.externalId);
      return true;
    });
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;

  if (!alerts.length) {
    return (
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          color: "var(--text-muted)",
          textAlign: "center",
          padding: "var(--space-8) 0",
        }}
      >
        NO ACTIVE ALERTS
      </div>
    );
  }

  return (
    <div>
      {alerts.map((alert) => (
        <AlertItem key={alert.externalId} alert={alert} />
      ))}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function SpaceWeatherPage() {
  return (
    <div>
      <SectionHeader label="Solar Wind" />
      <SolarWindSection />

      <div style={{ marginTop: "var(--space-12)" }}>
        <SectionHeader label="Kp Index" />
        <KpSection />
      </div>

      <div style={{ marginTop: "var(--space-12)" }}>
        <SectionHeader label="Active Alerts" />
        <AlertsSection />
      </div>
    </div>
  );
}
