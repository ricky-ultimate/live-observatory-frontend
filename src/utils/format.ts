export const timeAgo = (date: Date | string): string => {
  const ms = Date.now() - new Date(date).getTime();
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

export const formatNumber = (n: number, decimals = 0): string =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const magColor = (mag: number): string => {
  if (mag < 2.0) return "var(--text-muted)";
  if (mag < 4.0) return "var(--text-secondary)";
  if (mag < 6.0) return "var(--yellow)";
  if (mag < 7.0) return "var(--orange)";
  return "var(--red)";
};

export const alertLevelColor = (
  level: string | null
): string => {
  switch (level) {
    case "GREEN":
    case "NORMAL":
      return "var(--green)";
    case "YELLOW":
    case "ADVISORY":
      return "var(--yellow)";
    case "ORANGE":
    case "WATCH":
      return "var(--orange)";
    case "RED":
    case "WARNING":
      return "var(--red)";
    default:
      return "var(--text-muted)";
  }
};
