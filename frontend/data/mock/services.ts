import type { Dependency, Service } from "@/types";

export const services: Service[] = [
  { id: "api-gateway", name: "API Gateway", kind: "gateway", health: "healthy", latencyMs: 96, errorRate: 0.4, cpu: 34, memory: 48, rps: 1240 },
  { id: "checkout-api", name: "Checkout API", kind: "api", health: "degraded", latencyMs: 1840, errorRate: 7.2, cpu: 58, memory: 61, rps: 310 },
  { id: "payment-service", name: "Payment Service", kind: "api", health: "down", latencyMs: 4100, errorRate: 18.6, cpu: 71, memory: 66, rps: 182 },
  { id: "inventory-service", name: "Inventory Service", kind: "api", health: "healthy", latencyMs: 74, errorRate: 0.2, cpu: 29, memory: 44, rps: 295 },
  { id: "postgres", name: "PostgreSQL", kind: "database", health: "degraded", latencyMs: 640, errorRate: 3.1, cpu: 82, memory: 73, rps: 920 },
  { id: "redis", name: "Redis", kind: "cache", health: "healthy", latencyMs: 3, errorRate: 0, cpu: 18, memory: 39, rps: 2100 },
  { id: "payment-provider", name: "External Payment Provider", kind: "external", health: "healthy", latencyMs: 230, errorRate: 0.6, cpu: 0, memory: 0, rps: 176 },
  { id: "notification-worker", name: "Notification Worker", kind: "worker", health: "healthy", latencyMs: 120, errorRate: 0.3, cpu: 22, memory: 41, rps: 64 },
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

export const serviceName = (id: string) => services.find((s) => s.id === id)?.name ?? id;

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
