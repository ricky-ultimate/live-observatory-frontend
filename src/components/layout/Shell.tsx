import Topbar from "./Topbar";
import Sidebar from "./Sidebar";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <Topbar />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar />
        <main
          style={{
            flex: 1,
            overflowY: "scroll",
            padding: "var(--space-12)",
            background: "var(--bg-base)",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
