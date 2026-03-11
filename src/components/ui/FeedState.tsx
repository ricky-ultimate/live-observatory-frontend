type FeedStateType = "loading" | "empty" | "error";

const STATE_TEXT: Record<FeedStateType, string> = {
  loading: "FETCHING DATA...",
  empty: "NO DATA IN WINDOW",
  error: "FEED UNAVAILABLE",
};

export default function FeedState({ state }: { state: FeedStateType }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "11px",
        color: state === "error" ? "var(--red)" : "var(--text-muted)",
      }}
    >
      {STATE_TEXT[state]}
    </div>
  );
}
