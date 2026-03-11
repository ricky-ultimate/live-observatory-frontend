"use client";

import { useEffect, useState } from "react";
import { useWebSocket } from "@/context/WebSocketContext";

interface WithExternalId {
  externalId: string;
}

interface UseWSFeedResult<T> {
  incoming: T[];
  flashIds: Set<string>;
}

export function useWSFeed<T extends WithExternalId>(
  source: string
): UseWSFeedResult<T> {
  const { subscribe } = useWebSocket();
  const [incoming, setIncoming] = useState<T[]>([]);
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    return subscribe(source, (msg) => {
      const item = msg.data as T;

      setIncoming((prev) => {
        if (prev.some((e) => e.externalId === item.externalId)) return prev;
        return [item, ...prev];
      });

      setFlashIds((prev) => new Set([...prev, item.externalId]));

      setTimeout(() => {
        setFlashIds((prev) => {
          const next = new Set(prev);
          next.delete(item.externalId);
          return next;
        });
      }, 700);
    });
  }, [source, subscribe]);

  return { incoming, flashIds };
}
