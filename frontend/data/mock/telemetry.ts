import type { LogEntry, MetricPoint, Service, Span, Trace } from "@/types";
import { clock } from "@/lib/format";
import { faults } from "./faults";
import { incidents } from "./incidents";
import { services } from "./services";

const START = "2026-12-13T14:35:00Z";

/** Deterministic pseudo-noise, so renders are repeatable. */
const noise = (i: number, seed: number) => (Math.sin(i * 12.9898 + seed * 78.233) + 1) / 2;

export function metricSeries(s: Service, minutes: number): MetricPoint[] {
  const unhealthy = s.health !== "healthy";
  return Array.from({ length: 30 }, (_, i) => {
    const spike = unhealthy ? (i > 20 ? (i - 20) / 9 : 0.08) : 1;
    const seed = s.id.length + minutes;
    return {
      time: clock(START, -((29 - i) * minutes * 60) / 30).slice(0, 5),
      latency: Math.round(s.latencyMs * spike * (0.85 + noise(i, seed) * 0.3)),
      errorRate: Number((s.errorRate * spike * (0.7 + noise(i, seed + 1) * 0.6)).toFixed(2)),
      throughput: Math.round(s.rps * (0.8 + noise(i, seed + 2) * 0.4)),
    };
  });
}

const routine = ["Request completed", "Health check passed", "Cache hit for product list", "Order accepted"];

export const logs: LogEntry[] = Array.from({ length: 60 }, (_, i) => {
  const incident = incidents[i % 4];
  const bad = i % 4 === 0 || i % 9 === 0;
  const serviceId = bad ? incident.serviceId : services[i % services.length].id;
  return {
    time: clock(START, -i * 11),
    level: bad ? (i % 8 === 0 ? "WARN" : "ERROR") : "INFO",
    serviceId,
    traceId: `tr-${(0x6a3f2 + Math.floor(i / 3) * 977).toString(16)}`,
    message: bad ? faults[incident.kind].log : `${routine[i % routine.length]} in ${8 + ((i * 37) % 180)}ms`,
  };
});

const span = (id: string, serviceId: string, operation: string, depth: number, startMs: number, durationMs: number, status: Span["status"] = "ok"): Span =>
  ({ id, serviceId, operation, depth, startMs, durationMs, status });

export const traces: Trace[] = [
  {
    id: "tr-6a3f2", durationMs: 3320, spans: [
      span("s1", "api-gateway", "POST /checkout", 0, 0, 3320, "error"),
      span("s2", "checkout-api", "createOrder", 1, 14, 3290, "slow"),
      span("s3", "inventory-service", "reserveStock", 2, 30, 110),
      span("s4", "redis", "GET cart", 2, 145, 6),
      span("s5", "payment-service", "charge", 2, 160, 3120, "error"),
      span("s6", "postgres", "acquire connection", 3, 175, 3000, "error"),
      span("s7", "notification-worker", "publish order.failed", 2, 3285, 18),
    ],
  },
  {
    id: "tr-6a7c3", durationMs: 462, spans: [
      span("s1", "api-gateway", "POST /checkout", 0, 0, 462),
      span("s2", "checkout-api", "createOrder", 1, 12, 440),
      span("s3", "inventory-service", "reserveStock", 2, 26, 84),
      span("s4", "payment-service", "charge", 2, 118, 318),
      span("s5", "postgres", "INSERT payment", 3, 130, 22),
      span("s6", "payment-provider", "authorize", 3, 160, 262),
    ],
  },
];
