"use client";

import { useMemo, useRef, useEffect } from "react";
import { useFeedFetch } from "@/hooks/useFeedFetch";
import { useWSFeed } from "@/hooks/useWSFeed";
import SectionHeader from "@/components/ui/SectionHeader";
import FeedState from "@/components/ui/FeedState";
import type { FeedEvent, NormalizedConflictArticle } from "@/types/feeds";

const MAX_ROWS = 250;

const truncateUrl = (url: string, max = 80): string =>
  url.length > max ? url.slice(0, max) + "…" : url;

function ArticleItem({
  article,
  isFlashing,
}: {
  article: NormalizedConflictArticle;
  isFlashing: boolean;
}) {
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = flashRef.current;
    if (!el || !isFlashing) return;
    el.style.borderLeftColor = "var(--accent)";
    const id = setTimeout(() => {
      el.style.borderLeftColor = "var(--border-subtle)";
    }, 600);
    return () => clearTimeout(id);
  }, [isFlashing]);

  return (
    <div
      ref={flashRef}
      style={{
        paddingTop: "var(--space-4)",
        paddingBottom: "var(--space-4)",
        paddingLeft: "var(--space-4)",
        borderBottom: "1px solid var(--border-subtle)",
        borderLeft: "2px solid var(--border-subtle)",
        transition: "border-left-color 600ms ease, background 100ms ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.background = "var(--bg-elevated)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.background = "transparent";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-2)",
          gap: "var(--space-4)",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--text-muted)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {article.domain} · {article.sourcecountry} · {article.language}
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--text-muted)",
            flexShrink: 0,
          }}
        >
          {new Date(article.recordedAt).toISOString()}
        </span>
      </div>

      <div
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "14px",
          color: "var(--text-primary)",
          lineHeight: 1.5,
          marginBottom: "var(--space-2)",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {article.title}
      </div>

     <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--text-secondary)",
          display: "block",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          textDecoration: "none",
        }}
        onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
          e.currentTarget.style.color = "var(--accent)";
        }}
        onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
          e.currentTarget.style.color = "var(--text-secondary)";
        }}
      >
        {truncateUrl(article.url)}
      </a>
    </div>
  );
}

function ArticleFeed({
  articles,
  flashIds,
}: {
  articles: NormalizedConflictArticle[];
  flashIds: Set<string>;
}) {
  if (!articles.length) return <FeedState state="empty" />;

  return (
    <div>
      {articles.map((article) => (
        <ArticleItem
          key={article.externalId}
          article={article}
          isFlashing={flashIds.has(article.externalId)}
        />
      ))}
    </div>
  );
}

export default function ConflictPage() {
  const fetchResult = useFeedFetch<FeedEvent<NormalizedConflictArticle>[]>(
    "/api/feeds/conflict/articles?hours=24"
  );
  const { incoming, flashIds } = useWSFeed<NormalizedConflictArticle>(
    "conflict/articles"
  );

  const articles = useMemo<NormalizedConflictArticle[]>(() => {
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

  return (
    <div>
      <SectionHeader label="Article Feed" />
      {isLoading ? (
        <FeedState state="loading" />
      ) : isError ? (
        <FeedState state="error" />
      ) : (
        <ArticleFeed articles={articles} flashIds={flashIds} />
      )}
    </div>
  );
}
