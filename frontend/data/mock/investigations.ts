import type { Incident, Investigation } from "@/types";
import { faults } from "./faults";
import { blastRadius, serviceName } from "./services";

/** Builds a simulated report from the incident's fault profile. */
export function getInvestigation(incident: Incident): Investigation {
  const f = faults[incident.kind];
  const service = serviceName(incident.serviceId);
  const affected = blastRadius(incident.serviceId).map(serviceName);

  return {
    incidentId: incident.id,
    summary: `${f.cause}, affecting ${service}, is the leading explanation. ${f.signal} The timing is consistent, but this is a correlation until the fix is verified.`,
    impact: affected.length > 1 ? `${affected.length} services affected: ${affected.join(", ")}.` : `Contained to ${service}.`,
    steps: [
      { offset: 1, stage: "Intake", message: "Incident received." },
      { offset: 3, stage: "Dependencies", message: "Analyzing service dependencies.", tool: "get_dependency_graph" },
      { offset: 5, stage: "Metrics", message: "Querying Prometheus metrics.", tool: "query_metrics", evidenceId: "E1" },
      { offset: 7, stage: "Logs", message: "Grouping error signatures.", tool: "query_logs", evidenceId: "E2" },
      { offset: 8, stage: "Traces", message: "Retrieving correlated traces.", tool: "get_trace_details", evidenceId: "E3" },
      { offset: 11, stage: "Deployments", message: "Comparing recent deployments.", tool: "get_recent_deployments", evidenceId: "E4" },
      { offset: 13, stage: "Knowledge", message: "Searching past incidents and runbooks.", tool: "search_historical_incidents", evidenceId: "E5" },
      { offset: 15, stage: "Hypotheses", message: "Root-cause hypotheses generated." },
    ],
    evidence: [
      { id: "E1", source: "metrics", summary: f.signal, detail: `Compared with the same window over the previous 7 days for ${service}.` },
      { id: "E2", source: "logs", summary: f.log, detail: "Most frequent new error signature in the incident window." },
      { id: "E3", source: "traces", summary: f.trace, detail: "Based on a sample of 40 failed or slow traces." },
      { id: "E4", source: "deployments", summary: f.change, detail: "Deployment and configuration events within six hours." },
      { id: "E5", source: "runbook", summary: `Runbook found: ${f.name.toLowerCase()}.`, detail: "A similar past incident is a hint, not proof." },
    ],
    hypotheses: [
      { id: "H1", title: f.cause, confidence: 82, supporting: ["E1", "E2", "E3", "E4"], contradicting: [] },
      { id: "H2", title: f.alternative, confidence: 34, supporting: ["E2"], contradicting: [f.against] },
      { id: "H3", title: "Host-level resource contention", confidence: 9, supporting: [], contradicting: ["Other workloads on the same host are unaffected."] },
    ],
    unknowns: [f.unknown, "Confidence scores are illustrative and not calibrated."],
    actions: [
      { id: "A1", title: f.action, detail: "State-changing. Runs only after human approval.", changesState: true },
      { id: "A2", title: "Verify recovery against the 7-day baseline", detail: "Read-only check.", changesState: false },
    ],
  };
}
