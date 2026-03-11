"use client";

import { useState, useMemo } from "react";
import { useFeedFetch } from "@/hooks/useFeedFetch";
import { useWSFeed } from "@/hooks/useWSFeed";
import SectionHeader from "@/components/ui/SectionHeader";
import FeedState from "@/components/ui/FeedState";
import { alertLevelColor } from "@/utils/format";
import type {
  FeedEvent,
  NormalizedVolcano,
  VolcanoColorCode,
  VolcanoAlertLevel,
} from "@/types/feeds";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ELEVATED_COLS = "90px 100px 200px 1fr 80px 160px";
const MONITORED_COLS = "200px 1fr 80px 160px";
const HISTORY_COLS = "160px 100px 1fr";

const cellBase: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
  display: "flex",
  alignItems: "center",
  padding: "0 var(--space-2)",
  overflow: "hidden",
};

// ─── Table header ─────────────────────────────────────────────────────────────

function TableHead({
  columns,
  labels,
}: {
  columns: string;
  labels: string[];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: columns,
        borderBottom: "1px solid var(--border)",
        paddingBottom: "var(--space-2)",
      }}
    >
      {labels.map((label) => (
        <div
          key={label}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "9px",
            fontWeight: 500,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            padding: "0 var(--space-2)",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

// ─── Elevated row ─────────────────────────────────────────────────────────────

function ElevatedRow({
  volcano,
  isSelected,
  onSelect,
}: {
  volcano: NormalizedVolcano;
  isSelected: boolean;
  onSelect: (vnum: string) => void;
}) {
  const alertColor = alertLevelColor(volcano.alertLevel as string | null);
  const colorCodeColor = alertLevelColor(volcano.colorCode as string | null);

  return (
    <div
      onClick={() => onSelect(volcano.vnum)}
      style={{
        display: "grid",
        gridTemplateColumns: ELEVATED_COLS,
        height: "40px",
        borderBottom: "1px solid var(--border-subtle)",
        borderLeft: isSelected
          ? "2px solid var(--accent)"
          : "2px solid transparent",
        cursor: "pointer",
        background: isSelected ? "var(--bg-elevated)" : "transparent",
        transition: "background 100ms ease",
      }}
      onMouseEnter={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLDivElement).style.background =
            "var(--bg-elevated)";
      }}
      onMouseLeave={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLDivElement).style.background = "transparent";
      }}
    >
      <div style={{ ...cellBase, color: alertColor, textTransform: "uppercase" }}>
        {volcano.alertLevel ?? "—"}
      </div>
      <div style={{ ...cellBase, color: colorCodeColor, textTransform: "uppercase" }}>
        {volcano.colorCode ?? "—"}
      </div>
      <div
        style={{
          ...cellBase,
          color: "var(--text-primary)",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          display: "flex",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {volcano.name}
        </span>
      </div>
      <div
        style={{
          ...cellBase,
          color: "var(--text-secondary)",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          display: "flex",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {volcano.region ?? "—"}
        </span>
      </div>
      <div style={{ ...cellBase, color: "var(--text-secondary)" }}>
        {volcano.state ?? "—"}
      </div>
      <div
        style={{
          ...cellBase,
          color: "var(--text-muted)",
          fontSize: "10px",
        }}
      >
        {volcano.updatedAt
          ? new Date(volcano.updatedAt).toISOString()
          : "—"}
      </div>
    </div>
  );
}

// ─── Monitored row ────────────────────────────────────────────────────────────

function MonitoredRow({ volcano }: { volcano: NormalizedVolcano }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: MONITORED_COLS,
        height: "40px",
        borderBottom: "1px solid var(--border-subtle)",
        borderLeft: "2px solid transparent",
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
          ...cellBase,
          color: "var(--text-primary)",
          overflow: "hidden",
          display: "flex",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {volcano.name}
        </span>
      </div>
      <div
        style={{
          ...cellBase,
          color: "var(--text-secondary)",
          overflow: "hidden",
          display: "flex",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {volcano.region ?? "—"}
        </span>
      </div>
      <div style={{ ...cellBase, color: "var(--text-secondary)" }}>
        {volcano.state ?? "—"}
      </div>
      <div
        style={{
          ...cellBase,
          color: "var(--text-muted)",
          fontSize: "10px",
        }}
      >
        {volcano.updatedAt
          ? new Date(volcano.updatedAt).toISOString()
          : "—"}
      </div>
    </div>
  );
}

// ─── History panel ────────────────────────────────────────────────────────────

function HistoryPanel({
  vnum,
  name,
  onClose,
}: {
  vnum: string;
  name: string;
  onClose: () => void;
}) {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedVolcano>[]>(
    `/api/feeds/volcanoes/${vnum}/history?days=30`
  );

  const events = useMemo<NormalizedVolcano[]>(() => {
    if (fetchResult.status !== "success") return [];
    return fetchResult.data.map((e) => e.payload);
  }, [fetchResult]);

  return (
    <div
      style={{
        marginTop: "var(--space-8)",
        borderTop: "1px solid var(--border)",
        paddingTop: "var(--space-6)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "var(--space-3)",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.15em",
            color: "var(--text-secondary)",
            textTransform: "uppercase",
          }}
        >
          Alert History — {name}
        </span>
        <button
          onClick={onClose}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--accent)",
            background: "none",
            border: "none",
            cursor: "pointer",
            letterSpacing: "0.1em",
            padding: 0,
          }}
        >
          [CLOSE]
        </button>
      </div>
      <hr style={{ border: "none", borderTop: "1px solid var(--border)", marginBottom: "var(--space-6)" }} />

      {fetchResult.status === "loading" && <FeedState state="loading" />}
      {fetchResult.status === "error" && <FeedState state="error" />}
      {fetchResult.status === "success" && events.length === 0 && (
        <FeedState state="empty" />
      )}
      {fetchResult.status === "success" && events.length > 0 && (
        <div>
          <TableHead
            columns={HISTORY_COLS}
            labels={["Time", "Color Code", "Alert Level"]}
          />
          {events.map((v, i) => {
            const alertColor = alertLevelColor(v.alertLevel as string | null);
            const colorCodeColor = alertLevelColor(v.colorCode as string | null);

            return (
              <div
                key={`${v.vnum}-${i}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: HISTORY_COLS,
                  height: "36px",
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                <div
                  style={{
                    ...cellBase,
                    color: "var(--text-muted)",
                    fontSize: "10px",
                  }}
                >
                  {new Date(v.recordedAt).toISOString()}
                </div>
                <div
                  style={{
                    ...cellBase,
                    color: colorCodeColor,
                    textTransform: "uppercase",
                  }}
                >
                  {v.colorCode ?? "—"}
                </div>
                <div
                  style={{
                    ...cellBase,
                    color: alertColor,
                    textTransform: "uppercase",
                  }}
                >
                  {v.alertLevel ?? "—"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Elevated section ─────────────────────────────────────────────────────────

function ElevatedSection({
  selectedVnum,
  onSelect,
}: {
  selectedVnum: string | null;
  onSelect: (v: NormalizedVolcano | null) => void;
}) {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedVolcano>[]>(
    "/api/feeds/volcanoes/elevated"
  );
  const { incoming } = useWSFeed<NormalizedVolcano>("volcano/elevated");

  const volcanoes = useMemo<NormalizedVolcano[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems].filter((v) => {
      if (seen.has(v.externalId)) return false;
      seen.add(v.externalId);
      return true;
    });
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;
  if (!volcanoes.length) return <FeedState state="empty" />;

  const selectedVolcano = volcanoes.find((v) => v.vnum === selectedVnum) ?? null;

  const handleSelect = (vnum: string) => {
    const v = volcanoes.find((x) => x.vnum === vnum) ?? null;
    if (selectedVnum === vnum) {
      onSelect(null);
    } else {
      onSelect(v);
    }
  };

  return (
    <div>
      <TableHead
        columns={ELEVATED_COLS}
        labels={["Alert", "Color Code", "Name", "Region", "State", "Last Updated"]}
      />
      {volcanoes.map((v) => (
        <ElevatedRow
          key={v.vnum}
          volcano={v}
          isSelected={selectedVnum === v.vnum}
          onSelect={handleSelect}
        />
      ))}
      {selectedVnum && selectedVolcano && (
        <HistoryPanel
          vnum={selectedVnum}
          name={selectedVolcano.name}
          onClose={() => onSelect(null)}
        />
      )}
    </div>
  );
}

// ─── Monitored section ────────────────────────────────────────────────────────

function MonitoredSection() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedVolcano>[]>(
    "/api/feeds/volcanoes/monitored"
  );
  const { incoming } = useWSFeed<NormalizedVolcano>("volcano/monitored");

  const volcanoes = useMemo<NormalizedVolcano[]>(() => {
    const restItems =
      fetchResult.status === "success"
        ? fetchResult.data.map((e) => e.payload)
        : [];

    const seen = new Set<string>();
    return [...incoming, ...restItems]
      .filter((v) => {
        if (seen.has(v.externalId)) return false;
        seen.add(v.externalId);
        return true;
      })
      .slice(0, 200);
  }, [incoming, fetchResult]);

  const isLoading = fetchResult.status === "loading" && incoming.length === 0;
  const isError = fetchResult.status === "error" && incoming.length === 0;

  if (isLoading) return <FeedState state="loading" />;
  if (isError) return <FeedState state="error" />;
  if (!volcanoes.length) return <FeedState state="empty" />;

  return (
    <div>
      <TableHead
        columns={MONITORED_COLS}
        labels={["Name", "Region", "State", "Last Updated"]}
      />
      {volcanoes.map((v) => (
        <MonitoredRow key={v.vnum} volcano={v} />
      ))}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function VolcanoesPage() {
  const [selectedVolcano, setSelectedVolcano] =
    useState<NormalizedVolcano | null>(null);

  return (
    <div>
      <SectionHeader label="Elevated Alert Status" />
      <ElevatedSection
        selectedVnum={selectedVolcano?.vnum ?? null}
        onSelect={setSelectedVolcano}
      />

      <div style={{ marginTop: "var(--space-12)" }}>
        <SectionHeader label="Monitored Inventory" />
        <MonitoredSection />
      </div>
    </div>
  );
}
