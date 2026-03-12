"use client";

import { useMemo } from "react";
import { useFeedFetch } from "@/hooks/useFeedFetch";
import { useWSFeed } from "@/hooks/useWSFeed";
import SectionHeader from "@/components/ui/SectionHeader";
import FeedState from "@/components/ui/FeedState";
import { formatNumber } from "@/utils/format";
import type { FeedEvent, NormalizedAsteroid } from "@/types/feeds";

const MAX_ROWS = 200;

const GRID_COLS =
  "110px 200px 130px 120px 130px 90px 90px 90px";

const HEADERS: { label: string; align: "left" | "right" | "center" }[] = [
  { label: "Date", align: "left" },
  { label: "Name", align: "left" },
  { label: "Miss Dist (KM)", align: "right" },
  { label: "Miss Dist (Lunar)", align: "right" },
  { label: "Velocity (KM/H)", align: "right" },
  { label: "Diam Min", align: "right" },
  { label: "Diam Max", align: "right" },
  { label: "Hazardous", align: "center" },
];

function TableHead() {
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

function AsteroidRow({ asteroid }: { asteroid: NormalizedAsteroid }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: GRID_COLS,
        height: "36px",
        borderBottom: "1px solid var(--border-subtle)",
        borderLeft: asteroid.isPotentiallyHazardous
          ? "2px solid var(--red)"
          : "2px solid transparent",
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
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--text-secondary)",
          display: "flex",
          alignItems: "center",
          padding: "0 var(--space-2)",
        }}
      >
        {asteroid.closeApproachDate}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 var(--space-2)",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        <a
          href={asteroid.nasaJplUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            color: "var(--accent)",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%",
            textDecoration: "none",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.textDecoration =
              "underline";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.textDecoration =
              "none";
          }}
        >
          {asteroid.name}
        </a>
      </div>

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
        {formatNumber(Math.round(asteroid.missDistanceKm))}
      </div>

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
        {asteroid.missDistanceLunar.toFixed(2)}
      </div>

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
        {formatNumber(Math.round(asteroid.velocityKmPerHour))}
      </div>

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
        {asteroid.estimatedDiameterMinKm.toFixed(3)}
      </div>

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
        {asteroid.estimatedDiameterMaxKm.toFixed(3)}
      </div>

      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: asteroid.isPotentiallyHazardous
            ? "var(--red)"
            : "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {asteroid.isPotentiallyHazardous ? "YES" : "NO"}
      </div>
    </div>
  );
}

function AsteroidTable({ asteroids }: { asteroids: NormalizedAsteroid[] }) {
  if (!asteroids.length) return <FeedState state="empty" />;

  const sorted = [...asteroids].sort(
    (a, b) =>
      new Date(a.closeApproachDate).getTime() -
      new Date(b.closeApproachDate).getTime()
  );

  return (
    <div>
      <TableHead />
      {sorted.map((a) => (
        <AsteroidRow key={a.externalId} asteroid={a} />
      ))}
    </div>
  );
}

function CloseApproachesSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/upcoming?days=7"
  );
  const { incoming } = useWSFeed<NormalizedAsteroid>("asteroid");

  const asteroids = useMemo<NormalizedAsteroid[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems]
      .filter((a) => {
        if (seen.has(a.externalId)) return false;
        seen.add(a.externalId);
        return true;
      })
      .slice(0, MAX_ROWS);
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;

  return <AsteroidTable asteroids={asteroids} />;
}

function HazardousSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/hazardous?days=7"
  );
  const { incoming } = useWSFeed<NormalizedAsteroid>("asteroid");

  const asteroids = useMemo<NormalizedAsteroid[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems]
      .filter((a) => {
        if (seen.has(a.externalId)) return false;
        seen.add(a.externalId);
        return true;
      })
      .filter((a) => a.isPotentiallyHazardous)
      .slice(0, MAX_ROWS);
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;

  return <AsteroidTable asteroids={asteroids} />;
}

export default function AsteroidsPage() {
  const upcomingResult = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/upcoming?days=7"
  );
  const hazardousResult = useFeedFetch<FeedEvent<NormalizedAsteroid>[]>(
    "/api/feeds/asteroids/hazardous?days=7"
  );

  const hazardousCount =
    hazardousResult.status === "success" ? hazardousResult.data.length : null;

  return (
    <div>
      <SectionHeader label="Close Approaches" />
      <CloseApproachesSection />

      <div style={{ marginTop: "var(--space-12)" }}>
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
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
            }}
          >
            <span>Potentially Hazardous Approaches</span>
            {hazardousCount !== null && (
              <>
                <span style={{ color: "var(--text-muted)" }}>·</span>
                <span style={{ color: "var(--red)" }}>
                  {hazardousCount} objects
                </span>
              </>
            )}
          </div>
          <hr
            style={{ border: "none", borderTop: "1px solid var(--border)" }}
          />
        </div>
        <HazardousSection />
      </div>
    </div>
  );
}
