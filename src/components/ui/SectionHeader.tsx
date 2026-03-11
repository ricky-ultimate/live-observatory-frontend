export default function SectionHeader({ label }: { label: string }) {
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
