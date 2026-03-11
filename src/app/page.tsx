"use client";

import { useFeedFetch } from "@/hooks/useFeedFetch";
import { timeAgo } from "@/utils/format";
import type {
  FeedEvent,
  NormalizedEarthquake,
  NormalizedKpIndex,
  NormalizedVolcano,
  NormalizedConflictArticle,
  NormalizedAsteroid,
} from "@/types/feeds";

function SectionHeader({ label }: { label: string }) {
  return (
    <div style={{ marginBottom: "var(--space-6)" }}>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          fontWeight: 500,
          letterSpacing: "0.15em",
          color: "var(--text-secondary)",
          textTransform: "uppercase",
          marginBottom: "var(--space-3)",
        }}
      >
        {label}
      </div>
      <hr style={{ border: "none", borderTop: "1px solid var(--border)" }} />
    </div>
  );
}

interface OverviewRowProps {
  name: string;
  keyValue: string;
  subLabel: string;
  timestamp: string | null;
}

function OverviewRow({ name, keyValue, subLabel, timestamp }: OverviewRowProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: "52px",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          fontWeight: 400,
          letterSpacing: "0.15em",
          color: "var(--text-muted)",
          textTransform: "uppercase",
          width: "140px",
          flexShrink: 0,
        }}
      >
        {name}
      </span>

      <span
        style={{
          flex: 1,
          display: "block",
          borderBottom: "1px solid var(--border-subtle)",
          margin: "0 16px",
          height: "1px",
          alignSelf: "center",
        }}
      />

      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "20px",
          fontWeight: 400,
          color: "var(--text-primary)",
          flexShrink: 0,
        }}
      >
        {keyValue}
      </span>

      <span
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "12px",
          color: "var(--text-secondary)",
          marginLeft: "var(--space-2)",
          flexShrink: 0,
        }}
      >
        {subLabel}
      </span>

      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--text-muted)",
          textAlign: "right",
          marginLeft: "auto",
          paddingLeft: "var(--space-8)",
          flexShrink: 0,
        }}
      >
        {timestamp ?? "—"}
      </span>
    </div>
  );
}

function OverviewRowPlaceholder({
  name,
  isError,
}: {
  name: string;
  isError?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: "52px",
        borderBottom: "1px solid var(--border-subtle)",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          letterSpacing: "0.15em",
          color: "var(--text-muted)",
          textTransform: "uppercase",
          width: "140px",
          flexShrink: 0,
        }}
      >
        {name}
      </span>

      <span
        style={{
          flex: 1,
          display: "block",
          borderBottom: "1px solid var(--border-subtle)",
          margin: "0 16px",
          height: "1px",
          alignSelf: "center",
        }}
      />

      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          color: isError ? "var(--red)" : "var(--text-muted)",
        }}
      >
        {isError ? "FEED UNAVAILABLE" : "FETCHING DATA..."}
      </span>
    </div>
  );
}

function EarthquakeRow() {
  const state = useFeedFetch<FeedEvent<NormalizedEarthquake>[]>(
    "/api/feeds/earthquakes?hours=24"
  );

  if (state.status === "loading")
    return <OverviewRowPlaceholder name="Earthquakes" />;
  if (state.status === "error")
    return <OverviewRowPlaceholder name="Earthquakes" isError />;

  const events = state.data;
  const latest = events[0];
  const mag = latest ? `M${latest.payload.magnitude.toFixed(1)}` : "—";
  const ts = latest ? timeAgo(latest.payload.recordedAt) : null;

  return (
    <OverviewRow
      name="Earthquakes"
      keyValue={mag}
      subLabel={`${events.length} events / 24h`}
      timestamp={ts}
    />
  );
}

function SpaceWeatherRow() {
  const kpState = useFeedFetch<FeedEvent<NormalizedKpIndex>[]>(
    "/api/feeds/space-weather/kp?hours=24"
  );

  if (kpState.status === "loading")
    return <OverviewRowPlaceholder name="Space Weather" />;
  if (kpState.status === "error")
    return <OverviewRowPlaceholder name="Space Weather" isError />;

  const latest = kpState.data[0];
  const kp =
    latest?.payload.kp != null
      ? `Kp ${latest.payload.kp.toFixed(1)}`
      : "—";
  const ts = latest ? timeAgo(latest.payload.recordedAt) : null;

  return (
    <OverviewRow
      name="Space Weather"
      keyValue={kp}
      subLabel="planetary k-index"
      timestamp={ts}
    />
  );
}

function VolcanoRow() {
  const state = useFeedFetch<FeedEvent<NormalizedVolcano>[]>(
    "/api/feeds/volcanoes/elevated"
  );

  if (state.status === "loading")
    return <OverviewRowPlaceholder name="Volcanoes" />;
  if (state.status === "error")
    return <OverviewRowPlaceholder name="Volcanoes" isError />;

  const count = state.data.length;
  const latest = state.data[0];
  const ts = latest ? timeAgo(latest.recordedAt) : null;

  return (
    <OverviewRow
      name="Volcanoes"
      keyValue={String(count)}
      subLabel="elevated alerts"
      timestamp={ts}
    />
  );
}

function ConflictRow() {
  const state = useFeedFetch<FeedEvent<NormalizedConflictArticle>[]>(
    "/api/feeds/conflict/articles?hours=24"
  );

  if (state.status === "loading")
    return <OverviewRowPlaceholder name="Conflict" />;
  if (state.status === "error")
    return <OverviewRowPlaceholder name="Conflict" isError />;

  const count = state.data.length;
  const latest = state.data[0];
  const ts = latest ? timeAgo(latest.payload.recordedAt) : null;

  return (
    <OverviewRow
      name="Conflict"
      keyValue={String(count)}
      subLabel="articles / 24h"
      timestamp={ts}
    />
  );
}

function AsteroidRow() {
  const upcomingState = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/upcoming?days=7"
  );
  const hazardousState = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/hazardous?days=7"
  );

  if (
    upcomingState.status === "loading" ||
    hazardousState.status === "loading"
  )
    return <OverviewRowPlaceholder name="Asteroids" />;

  if (
    upcomingState.status === "error" ||
    hazardousState.status === "error"
  )
    return <OverviewRowPlaceholder name="Asteroids" isError />;

  const count = upcomingState.data.length;
  const hazardous = hazardousState.data.length;
  const latest = upcomingState.data[0];
  const ts = latest ? timeAgo(latest.payload.recordedAt) : null;

  return (
    <OverviewRow
      name="Asteroids"
      keyValue={String(count)}
      subLabel={`approaches · ${hazardous} hazardous / 7d`}
      timestamp={ts}
    />
  );
}

export default function OverviewPage() {
  return (
    <div>
      <SectionHeader label="Feed Status" />
      <EarthquakeRow />
      <SpaceWeatherRow />
      <VolcanoRow />
      <ConflictRow />
      <AsteroidRow />
    </div>
  );
}
