import type { FaultKind, Incident, IncidentStatus, InvestigationStatus, Severity } from "@/types";

type Row = [string, string, Severity, string, FaultKind, string, IncidentStatus, InvestigationStatus, number?];

const rows: Row[] = [
  ["INC-1042", "Payment API degradation", "critical", "payment-service", "db-pool", "2026-12-13T14:32:00Z", "open", "awaiting-approval"],
  ["INC-1041", "Checkout requests timing out", "high", "checkout-api", "slow-dependency", "2026-12-13T13:58:00Z", "mitigating", "running"],
  ["INC-1040", "Order lookup queries slow", "medium", "postgres", "slow-query", "2026-12-13T11:20:00Z", "open", "queued"],
  ["INC-1039", "Notification worker restarting", "high", "notification-worker", "crash", "2026-12-13T07:04:00Z", "resolved", "complete", 26],
  ["INC-1038", "Gateway 5xx spike", "critical", "api-gateway", "error-burst", "2026-12-12T21:47:00Z", "resolved", "complete", 14],
  ["INC-1037", "Inventory memory growth", "medium", "inventory-service", "memory", "2026-12-12T09:15:00Z", "resolved", "complete", 63],
  ["INC-1036", "Cache round trips delayed", "low", "redis", "network", "2026-12-11T16:40:00Z", "resolved", "complete", 31],
  ["INC-1035", "Errors after checkout release", "critical", "checkout-api", "deploy", "2026-12-10T10:02:00Z", "resolved", "complete", 19],
  ["INC-1034", "Confirmation emails delayed", "low", "notification-worker", "queue", "2026-12-08T18:30:00Z", "resolved", "complete", 88],
  ["INC-1033", "Checkout CPU pinned", "high", "checkout-api", "cpu", "2026-12-06T12:11:00Z", "resolved", "complete", 42],
  ["INC-1032", "Card authorisation slowness", "medium", "payment-provider", "slow-dependency", "2026-12-01T08:25:00Z", "resolved", "complete", 54],
  ["INC-1031", "Stock service latency", "low", "inventory-service", "slow-query", "2026-11-24T15:50:00Z", "resolved", "complete", 37],
];

export const incidents: Incident[] = rows.map(
  ([id, title, severity, serviceId, kind, detectedAt, status, investigation, resolvedMinutes]) =>
    ({ id, title, severity, serviceId, kind, detectedAt, status, investigation, resolvedMinutes }),
);

export const getIncident = (id: string) => incidents.find((i) => i.id === id);
