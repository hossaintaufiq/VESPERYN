import type { AuditEvent, ScenarioRun } from "@/types";

export const overview = {
  mttdSeconds: 48,
  mttrMinutes: 34,
  trend: [
    { day: "Mon", incidents: 2, resolved: 2 }, { day: "Tue", incidents: 4, resolved: 3 },
    { day: "Wed", incidents: 1, resolved: 2 }, { day: "Thu", incidents: 3, resolved: 3 },
    { day: "Fri", incidents: 2, resolved: 2 }, { day: "Sat", incidents: 2, resolved: 2 },
    { day: "Sun", incidents: 5, resolved: 2 },
  ],
};

export const scenarioHistory: ScenarioRun[] = [
  { id: "RUN-18", kind: "db-pool", startedAt: "2026-12-13T14:31:00Z", outcome: "completed" },
  { id: "RUN-17", kind: "crash", startedAt: "2026-12-13T07:02:00Z", outcome: "reset" },
  { id: "RUN-16", kind: "memory", startedAt: "2026-12-12T08:35:00Z", outcome: "completed" },
];

export const evaluation = {
  metrics: [
    { label: "Top-1 accuracy", value: "68%", hint: "Correct cause ranked first" },
    { label: "Top-3 recall", value: "86%", hint: "Correct cause in first three" },
    { label: "Evidence precision", value: "81%", hint: "Cited evidence that is relevant" },
    { label: "Evidence coverage", value: "95%", hint: "Claims backed by evidence" },
    { label: "False-positive rate", value: "7%", hint: "Incidents raised on no-fault runs" },
    { label: "Detection delay", value: "48s", hint: "Median, fault start to alert" },
    { label: "Investigation latency", value: "41s", hint: "Median, alert to report" },
    { label: "Tool success rate", value: "97%", hint: "Tool calls that returned data" },
  ],
  comparison: [
    { fault: "DB pool", agent: 90, baseline: 70 }, { fault: "Dependency", agent: 85, baseline: 62 },
    { fault: "CPU", agent: 80, baseline: 74 }, { fault: "Memory", agent: 75, baseline: 68 },
    { fault: "Deploy", agent: 88, baseline: 52 }, { fault: "Network", agent: 62, baseline: 40 },
    { fault: "Cascade", agent: 58, baseline: 24 },
  ],
};

const e = (id: number, time: string, category: AuditEvent["category"], actor: string, action: string, resource: string, status: AuditEvent["status"] = "success"): AuditEvent =>
  ({ id: `AUD-${id}`, time: `2026-12-13T${time}Z`, category, actor, action, resource, status });

export const auditEvents: AuditEvent[] = [
  e(512, "14:32:15", "remediation", "vesperyn-agent", "Requested remediation approval", "INC-1042", "pending"),
  e(511, "14:32:14", "investigation", "vesperyn-agent", "Published ranked hypotheses", "INC-1042"),
  e(510, "14:32:11", "tool", "vesperyn-agent", "get_recent_deployments", "payment-service"),
  e(509, "14:32:08", "tool", "vesperyn-agent", "get_trace_details", "tr-6a3f2"),
  e(508, "14:32:05", "tool", "vesperyn-agent", "query_metrics", "payment-service"),
  e(507, "14:32:01", "investigation", "vesperyn-agent", "Started investigation", "INC-1042"),
  e(506, "14:31:00", "user", "demo.operator", "Ran scenario", "db-pool"),
  e(505, "07:31:00", "approval", "demo.operator", "Approved schema rollback", "INC-1039"),
  e(504, "07:19:00", "remediation", "vesperyn-agent", "Requested queue replay", "INC-1039", "rejected"),
  e(503, "07:06:00", "tool", "vesperyn-agent", "query_logs", "notification-worker", "failed"),
];
