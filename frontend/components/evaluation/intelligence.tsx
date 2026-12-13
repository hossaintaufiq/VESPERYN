import Link from "next/link";
import { PageHeader, Panel, Sim } from "@/components/common/ui";

const pipeline = [
  ["Anomaly detection", "Statistical baselines, error-rate and SLO checks", "Deterministic"],
  ["Correlation", "Links events by time, trace, service, deploy and dependency", "Deterministic"],
  ["Investigation agent", "Tests hypotheses through read-only tools", "Language model"],
  ["Knowledge retrieval", "Finds similar past incidents and runbooks", "Retrieval"],
  ["Remediation", "Stages allow-listed actions and waits for approval", "Human approval"],
];

const tools = ["get_service_health", "query_logs", "query_metrics", "get_trace_details", "get_dependency_graph", "get_recent_deployments", "search_historical_incidents", "get_runbook"];

export function Intelligence() {
  return (
    <>
      <PageHeader title="AI Intelligence" description="What reasons, what measures, and what needs a human"><Sim>Planned design</Sim></PageHeader>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {pipeline.map(([name, detail, kind], i) => (
          <li key={name} className="rounded-lg border bg-card p-4">
            <p className="font-mono text-xs text-primary">0{i + 1}</p>
            <p className="mt-2 text-sm font-medium">{name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
            <p className="mt-3 text-xs text-success">{kind}</p>
          </li>
        ))}
      </ol>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Agent tools" hint="all read-only">
          <ul className="grid gap-1 font-mono text-xs sm:grid-cols-2">{tools.map((t) => <li key={t} className="break-all rounded border px-2 py-1.5">{t}()</li>)}</ul>
        </Panel>
        <Panel title="Guardrails">
          <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
            <li>Telemetry is treated as data, never as instructions.</li>
            <li>Every claim cites evidence and lists alternatives.</li>
            <li>Correlation is not reported as proven causation.</li>
            <li>State changes require human approval.</li>
            <li>Steps, time and tokens are capped.</li>
          </ul>
          <Link href="/settings" className="mt-3 block text-sm text-primary hover:underline">Model and limit settings</Link>
        </Panel>
      </div>
    </>
  );
}
