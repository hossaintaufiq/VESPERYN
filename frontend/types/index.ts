export type Severity = "critical" | "high" | "medium" | "low";
export type IncidentStatus = "open" | "mitigating" | "resolved";
export type InvestigationStatus = "running" | "awaiting-approval" | "complete" | "queued";
export type Health = "healthy" | "degraded" | "down";

export type FaultKind =
  | "db-pool" | "slow-dependency" | "cpu" | "memory" | "error-burst"
  | "crash" | "queue" | "deploy" | "network" | "slow-query";

export interface Service {
  id: string;
  name: string;
  kind: "gateway" | "api" | "database" | "cache" | "external" | "worker";
  health: Health;
  latencyMs: number;
  errorRate: number;
  cpu: number;
  memory: number;
  rps: number;
}

export interface Dependency { from: string; to: string }

export interface Incident {
  id: string;
  title: string;
  severity: Severity;
  serviceId: string;
  kind: FaultKind;
  detectedAt: string;
  resolvedMinutes?: number;
  status: IncidentStatus;
  investigation: InvestigationStatus;
  fromScenario?: boolean;
}

export interface Evidence {
  id: string;
  source: "metrics" | "logs" | "traces" | "deployments" | "runbook";
  summary: string;
  detail: string;
}

export interface Hypothesis {
  id: string;
  title: string;
  confidence: number;
  supporting: string[];
  contradicting: string[];
}

export interface AgentStep {
  offset: number;
  stage: string;
  message: string;
  tool?: string;
  evidenceId?: string;
}

export interface RecommendedAction {
  id: string;
  title: string;
  detail: string;
  changesState: boolean;
}

export interface Investigation {
  incidentId: string;
  summary: string;
  impact: string;
  steps: AgentStep[];
  evidence: Evidence[];
  hypotheses: Hypothesis[];
  unknowns: string[];
  actions: RecommendedAction[];
}

export interface LogEntry {
  at: string;
  level: "INFO" | "WARN" | "ERROR";
  serviceId: string;
  traceId: string;
  message: string;
}

export interface Span {
  id: string;
  serviceId: string;
  operation: string;
  depth: number;
  startMs: number;
  durationMs: number;
  status: "ok" | "slow" | "error";
}

export interface Trace { id: string; at: string; durationMs: number; spans: Span[] }

export interface MetricPoint { time: string; latency: number; errorRate: number; throughput: number }

export interface Scenario {
  kind: FaultKind;
  name: string;
  description: string;
  serviceId: string;
  risk: "low" | "medium" | "high";
}

export interface ScenarioRun {
  id: string;
  kind: FaultKind;
  startedAt: string;
  outcome: "active" | "reset" | "completed";
}

export interface AuditEvent {
  id: string;
  time: string;
  category: "investigation" | "tool" | "user" | "approval" | "remediation";
  actor: string;
  action: string;
  resource: string;
  status: "success" | "pending" | "rejected" | "failed";
}
