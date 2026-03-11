"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { WSMessage } from "@/types/feeds";

export type WSStatus = "connecting" | "connected" | "disconnected";

type Listener = (message: WSMessage) => void;

interface WebSocketContextValue {
  status: WSStatus;
  subscribe: (source: string, listener: Listener) => () => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:5001";
const MAX_BACKOFF_MS = 30_000;

export function WebSocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<WSStatus>("connecting");
  const wsRef = useRef<WebSocket | null>(null);
  const listenersRef = useRef<Map<string, Set<Listener>>>(new Map());
  const backoffRef = useRef(1_000);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    setStatus("connecting");

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      setStatus("connected");
      backoffRef.current = 1_000;
    };

    ws.onmessage = (event: MessageEvent) => {
      try {
        const message: WSMessage = JSON.parse(event.data as string);
        const listeners = listenersRef.current.get(message.source);
        if (listeners) {
          listeners.forEach((fn) => fn(message));
        }
      } catch {
        // discard malformed frames
      }
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      setStatus("disconnected");
      wsRef.current = null;
      reconnectTimerRef.current = setTimeout(() => {
        backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
        connect();
      }, backoffRef.current);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, [connect]);

  const subscribe = useCallback(
    (source: string, listener: Listener): (() => void) => {
      if (!listenersRef.current.has(source)) {
        listenersRef.current.set(source, new Set());
      }
      listenersRef.current.get(source)!.add(listener);

      return () => {
        listenersRef.current.get(source)?.delete(listener);
      };
    },
    []
  );

  return (
    <WebSocketContext.Provider value={{ status, subscribe }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket(): WebSocketContextValue {
  const ctx = useContext(WebSocketContext);
  if (!ctx) {
    throw new Error("useWebSocket must be used within WebSocketProvider");
  }
  return ctx;
}
