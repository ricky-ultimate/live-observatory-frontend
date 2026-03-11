"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
}

interface NavGroup {
  section: string;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  {
    section: "Observatory",
    items: [{ label: "Overview", href: "/" }],
  },
  {
    section: "Feeds",
    items: [
      { label: "Earthquakes", href: "/earthquakes" },
      { label: "Space Weather", href: "/space-weather" },
      { label: "Volcanoes", href: "/volcanoes" },
      { label: "Conflict", href: "/conflict" },
      { label: "Asteroids", href: "/asteroids" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        width: "200px",
        flexShrink: 0,
        borderRight: "1px solid var(--border)",
        background: "var(--bg-base)",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {NAV.map((group) => (
        <div key={group.section}>
          <div
            style={{
              padding: "var(--space-4) var(--space-6)",
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              fontWeight: 500,
              letterSpacing: "0.2em",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              borderBottom: "1px solid var(--border)",
            }}
          >
            {group.section}
          </div>

          {group.items.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: "36px",
                  paddingLeft: isActive ? "22px" : "24px",
                  paddingRight: "var(--space-4)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "11px",
                  fontWeight: 400,
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  borderLeft: isActive
                    ? "2px solid var(--accent)"
                    : "2px solid transparent",
                  borderBottom: "1px solid var(--border-subtle)",
                  background: "transparent",
                  transition: "background 100ms ease, color 150ms ease",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLAnchorElement).style.background =
                      "var(--bg-elevated)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLAnchorElement).style.background =
                      "transparent";
                  }
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
