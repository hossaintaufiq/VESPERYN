import type { Incident, LogEntry, MetricPoint, Service, Span, Trace } from "@/types";
import { NOW, clock } from "@/lib/format";
import { faults } from "./faults";
import { dependencies, services } from "./services";

/** Deterministic pseudo-noise, so renders are repeatable. */
const noise = (i: number, seed: number) => (Math.sin(i * 12.9898 + seed * 78.233) + 1) / 2;
const MINUTE = 60_000;
const routine = ["Request completed", "Health check passed", "Connection reused", "Cache lookup finished"];

export interface MetricWindow {
  base: Service;
  /** State after onset, or null when the service is healthy. */
  peak: Service | null;
  onset: number;
  end: number;
  minutes: number;
}

export function metricSeries({ base, peak, onset, end, minutes }: MetricWindow): MetricPoint[] {
  return Array.from({ length: 30 }, (_, i) => {
    const t = end - ((29 - i) * minutes * MINUTE) / 29;
    const ramp = peak ? Math.min(Math.max((t - onset) / (3 * MINUTE) + (t >= onset ? 0.4 : 0), 0), 1) : 0;
    const mix = (a: number, b: number) => a + (b - a) * ramp;
    const seed = base.id.length + minutes;
    return {
      time: clock(new Date(t).toISOString()).slice(0, 5),
      latency: Math.round(mix(base.latencyMs, peak?.latencyMs ?? 0) * (0.85 + noise(i, seed) * 0.3)),
      errorRate: Number((mix(base.errorRate, peak?.errorRate ?? 0) * (0.7 + noise(i, seed + 1) * 0.6)).toFixed(2)),
      throughput: Math.round(base.rps * (0.8 + noise(i, seed + 2) * 0.4)),
    };
  });
}

const activeAt = (i: Incident, t: number) => {
  const start = Date.parse(i.detectedAt);
  const end = i.resolvedMinutes === undefined ? Infinity : start + i.resolvedMinutes * MINUTE;
  return t >= start && t <= end;
};

/** Log lines between two instants, newest first. */
export function logsBetween(incidents: Incident[], from: number, to: number): LogEntry[] {
  const entries: LogEntry[] = [];
  const STEP = 10_000;
  for (let t = to; t >= from; t -= STEP) {
    const n = Math.floor(t / STEP);
    const at = new Date(t).toISOString();
    const traceId = `tr-${(n % 1_048_575).toString(16)}`;
    const service = services[n % services.length];
    entries.push({ at, level: "INFO", serviceId: service.id, traceId, message: `${routine[n % routine.length]} in ${8 + ((n * 37) % 180)}ms` });
    incidents.forEach((incident, k) => {
      if ((n + k) % 3 === 0 && activeAt(incident, t)) {
        entries.push({ at, level: n % 2 ? "ERROR" : "WARN", serviceId: incident.serviceId, traceId, message: faults[incident.kind].log });
      }
    });
  }
  return entries;
}

/** A request path from the gateway down to the service, failing at the fault. */
export function traceFor(serviceId: string, at: number, incident?: Incident): Trace {
  const path = [serviceId];
  for (let current = serviceId; ; ) {
    const caller = dependencies.find((d) => d.to === current)?.from;
    if (!caller) break;
    path.unshift(caller);
    current = caller;
  }
  const child = dependencies.find((d) => d.from === serviceId)?.to;
  if (child) path.push(child);

  const origin = path.indexOf(serviceId);
  const seed = Math.floor(at / 1000) % 997;
  const own = incident ? 3000 + (seed % 200) : 40 + (seed % 60);
  const spans: Span[] = path.map((id, depth) => {
    const service = services.find((x) => x.id === id)!;
    const status: Span["status"] = !incident || depth > origin ? "ok" : depth === origin ? "error" : "slow";
    const durationMs = depth > origin ? Math.max(service.latencyMs, 4) : own + (origin - depth) * 45;
    const operation = service.kind === "database" ? "query" : service.kind === "cache" ? "GET" : service.kind === "external" ? "authorize" : "handle request";
    return { id: `s${depth + 1}`, serviceId: id, operation, depth, startMs: depth * 14, durationMs, status };
  });
  return { id: `tr-${(Math.floor(at / 10_000) % 1_048_575).toString(16)}-${serviceId.slice(0, 3)}`, at: new Date(at).toISOString(), durationMs: Math.max(...spans.map((x) => x.startMs + x.durationMs)), spans };
}

export const now = NOW.getTime();
