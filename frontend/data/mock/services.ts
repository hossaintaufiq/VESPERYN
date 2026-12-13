import type { Dependency, Incident, Service } from "@/types";

const s = (id: string, name: string, kind: Service["kind"], latencyMs: number, errorRate: number, cpu: number, memory: number, rps: number): Service =>
  ({ id, name, kind, health: "healthy", latencyMs, errorRate, cpu, memory, rps });

/** Healthy baseline. Current health is derived from unresolved incidents. */
export const services: Service[] = [
  s("api-gateway", "API Gateway", "gateway", 96, 0.4, 34, 48, 1240),
  s("checkout-api", "Checkout API", "api", 180, 0.3, 38, 51, 310),
  s("payment-service", "Payment Service", "api", 150, 0.3, 36, 52, 182),
  s("inventory-service", "Inventory Service", "api", 74, 0.2, 29, 44, 295),
  s("postgres", "PostgreSQL", "database", 12, 0.1, 41, 58, 920),
  s("redis", "Redis", "cache", 3, 0, 18, 39, 2100),
  s("payment-provider", "External Payment Provider", "external", 230, 0.6, 0, 0, 176),
  s("notification-worker", "Notification Worker", "worker", 120, 0.3, 22, 41, 64),
];

export const dependencies: Dependency[] = [
  { from: "api-gateway", to: "checkout-api" },
  { from: "api-gateway", to: "inventory-service" },
  { from: "checkout-api", to: "payment-service" },
  { from: "checkout-api", to: "inventory-service" },
  { from: "checkout-api", to: "redis" },
  { from: "payment-service", to: "postgres" },
  { from: "payment-service", to: "payment-provider" },
  { from: "inventory-service", to: "postgres" },
  { from: "inventory-service", to: "redis" },
  { from: "checkout-api", to: "notification-worker" },
];

export const serviceName = (id: string) => services.find((x) => x.id === id)?.name ?? id;

/** The service plus everything that calls it, directly or indirectly. */
export function blastRadius(id: string): string[] {
  const seen = new Set([id]);
  const queue = [id];
  while (queue.length) {
    const current = queue.shift()!;
    for (const d of dependencies) {
      if (d.to === current && !seen.has(d.from)) {
        seen.add(d.from);
        queue.push(d.from);
      }
    }
  }
  return [...seen];
}

type Fault = Pick<Incident, "serviceId" | "severity" | "kind">;

/** Baseline services with the effect of the given faults applied. */
export function applyFaults(active: Fault[]): Service[] {
  return services.map((service) => {
    let next = service;
    for (const { serviceId, severity, kind } of active) {
      const serious = severity === "critical" || severity === "high";
      if (service.id === serviceId) {
        next = {
          ...next,
          health: severity === "critical" || next.health === "down" ? "down" : "degraded",
          latencyMs: Math.max(next.latencyMs, serious ? 3200 : 640),
          errorRate: Math.max(next.errorRate, serious ? 16.4 : 3.1),
          cpu: kind === "cpu" ? 97 : next.cpu,
          memory: kind === "memory" ? 93 : next.memory,
        };
      } else if (serious && next.health !== "down" && blastRadius(serviceId).includes(service.id)) {
        next = { ...next, health: "degraded", latencyMs: Math.max(next.latencyMs, 900), errorRate: Math.max(next.errorRate, 5.8) };
      }
    }
    return next;
  });
}
