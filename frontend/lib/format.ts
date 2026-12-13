/** Fixed "now" for the simulated environment, so server and client render alike. */
export const NOW = new Date("2026-12-13T14:35:00Z");

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function clock(iso: string, offsetSeconds = 0) {
  const d = new Date(new Date(iso).getTime() + offsetSeconds * 1000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function dateTime(iso: string) {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${clock(iso).slice(0, 5)} UTC`;
}

export function hoursAgo(iso: string) {
  return (NOW.getTime() - new Date(iso).getTime()) / 3_600_000;
}

export function ms(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(2)}s` : `${Math.round(value)}ms`;
}
