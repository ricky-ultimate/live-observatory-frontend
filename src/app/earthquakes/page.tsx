"use client";

import { useMemo } from "react";
import { useFeedFetch } from "@/hooks/useFeedFetch";
import { useWSFeed } from "@/hooks/useWSFeed";
import SectionHeader from "@/components/ui/SectionHeader";
import FeedState from "@/components/ui/FeedState";
import type { FeedEvent, NormalizedEarthquake } from "@/types/feeds";
import { magColor } from "@/utils/format";

const GRID_COLS = "160px 80px 80px 90px 70px 1fr";
const MAX_ROWS = 200;

// ─── Meta item ─────────────────────────────────────────────────────────────────

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}
    >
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
          fontSize: "12px",
          color: "var(--text-primary)",
        }}
      >
        {value}
      </span>
    </span>
  );
}

// ─── Latest Event ──────────────────────────────────────────────────────────────

function LatestEvent({ event }: { event: NormalizedEarthquake }) {
  const color = magColor(event.magnitude);

  return (
    <div style={{ marginBottom: "var(--space-12)" }}>
      <div
        style={{
          display: "flex",
          gap: "var(--space-16)",
          marginBottom: "var(--space-6)",
        }}
      >
        {/* Magnitude */}
        <div style={{ flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "var(--space-1)",
              marginBottom: "var(--space-2)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "20px",
                color: "var(--text-secondary)",
              }}
            >
              M
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "48px",
                fontWeight: 200,
                lineHeight: 1,
                color,
              }}
            >
              {event.magnitude.toFixed(1)}
            </span>
          </div>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid var(--border)",
              marginBottom: "var(--space-2)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--text-muted)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}
          >
            Magnitude
          </span>
        </div>

        {/* Location */}
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "18px",
              color: "var(--text-primary)",
              marginBottom: "var(--space-2)",
              paddingTop: "22px",
            }}
          >
            {event.place}
          </div>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid var(--border)",
              marginBottom: "var(--space-2)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "var(--text-muted)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}
          >
            Location
          </span>
        </div>
      </div>

      {/* Metadata row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-8)",
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--text-muted)",
          }}
        >
          {new Date(event.recordedAt).toISOString()}
        </span>
        <MetaItem label="Depth" value={`${event.depth.toFixed(1)} km`} />
        <MetaItem label="Sig" value={String(event.significance)} />
        {event.tsunami && (
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              color: "var(--red)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
            }}
          >
            ⚠ Tsunami Potential
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Table header ──────────────────────────────────────────────────────────────

const HEADERS: { label: string; align: "left" | "center" | "right" }[] = [
  { label: "Time", align: "left" },
  { label: "Magnitude", align: "center" },
  { label: "Depth (KM)", align: "right" },
  { label: "Significance", align: "right" },
  { label: "Tsunami", align: "center" },
  { label: "Location", align: "left" },
];

function TableHeader() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: GRID_COLS,
        borderBottom: "1px solid var(--border)",
        paddingBottom: "var(--space-2)",
      }}
    >
      {HEADERS.map((h) => (
        <div
          key={h.label}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "9px",
            fontWeight: 500,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            textAlign: h.align,
            padding: "0 var(--space-2)",
          }}
        >
          {h.label}
        </div>
      ))}
    </div>
  );
}

// ─── Table row ─────────────────────────────────────────────────────────────────

function EarthquakeRow({
  event,
  isFlashing,
}: {
  event: NormalizedEarthquake;
  isFlashing: boolean;
}) {
  const color = magColor(event.magnitude);

  return (
    <div
      className={isFlashing ? "row-flash" : undefined}
      style={{
        display: "grid",
        gridTemplateColumns: GRID_COLS,
        height: "36px",
        borderBottom: "1px solid var(--border-subtle)",
        borderLeft: "2px solid var(--border-subtle)",
        transition: "background 100ms ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.background =
          "var(--bg-elevated)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.background = "transparent";
      }}
    >
      {/* TIME */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          padding: "0 var(--space-2)",
          overflow: "hidden",
        }}
      >
        {new Date(event.recordedAt).toISOString()}
      </div>

      {/* MAGNITUDE */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {event.magnitude.toFixed(1)}
      </div>

      {/* DEPTH */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--text-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "0 var(--space-2)",
        }}
      >
        {event.depth.toFixed(1)}
      </div>

      {/* SIGNIFICANCE */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--text-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "0 var(--space-2)",
        }}
      >
        {event.significance}
      </div>

      {/* TSUNAMI */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: event.tsunami ? "var(--red)" : "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {event.tsunami ? "YES" : "—"}
      </div>

      {/* LOCATION */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 var(--space-2)",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            color: "var(--text-primary)",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%",
          }}
        >
          {event.place}
        </span>
      </div>
    </div>
  );
}

// ─── Event Log ─────────────────────────────────────────────────────────────────

function EventLog({
  events,
  flashIds,
}: {
  events: NormalizedEarthquake[];
  flashIds: Set<string>;
}) {
  if (events.length === 0) return <FeedState state="empty" />;

  return (
    <div>
      <TableHeader />
      {events.map((eq) => (
        <EarthquakeRow
          key={eq.externalId}
          event={eq}
          isFlashing={flashIds.has(eq.externalId)}
        />
      ))}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function EarthquakesPage() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedEarthquake>[]>(
    "/api/feeds/earthquakes?hours=24"
  );
  const { incoming, flashIds } = useWSFeed<NormalizedEarthquake>("earthquake");

  const events = useMemo<NormalizedEarthquake[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems]
      .filter((e) => {
        if (seen.has(e.externalId)) return false;
        seen.add(e.externalId);
        return true;
      })
      .slice(0, MAX_ROWS);
  }, [incoming, fetchResult]);

  const latest = events[0] ?? null;
  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  return (
    <div>
      <SectionHeader label="Latest Event" />
      {isLoading ? (
        <FeedState state="loading" />
      ) : isError ? (
        <FeedState state="error" />
      ) : latest ? (
        <LatestEvent event={latest} />
      ) : (
        <FeedState state="empty" />
      )}

      <div style={{ marginTop: "var(--space-12)" }}>
        <SectionHeader label="Event Log" />
        {isLoading ? (
          <FeedState state="loading" />
        ) : isError ? (
          <FeedState state="error" />
        ) : (
          <EventLog events={events} flashIds={flashIds} />
        )}
      </div>
    </div>
  );
}
