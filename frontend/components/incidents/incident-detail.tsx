"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Chart } from "@/components/common/charts";
import { Empty, PageHeader, Panel, Sim, Status } from "@/components/common/ui";
import { LogViewer } from "@/components/telemetry/log-viewer";
import { TraceWaterfall } from "@/components/telemetry/trace-waterfall";
import { faults } from "@/data/mock/faults";
import { getInvestigation } from "@/data/mock/investigations";
import { applyFaults, blastRadius, serviceName, services } from "@/data/mock/services";
import { logsBetween, metricSeries, now, traceFor } from "@/data/mock/telemetry";
import { useEnvironment } from "@/hooks/use-environment";
import { clock, dateTime } from "@/lib/format";

export function IncidentDetail({ id }: { id: string }) {
  const { incidents } = useEnvironment();
  const incident = incidents.find((i) => i.id === id);
  if (!incident) {
    return (
      <>
        <Empty title={`${id} is not in this session`} hint="Scenario incidents are cleared when the page reloads." />
        <Link href="/incidents" className="self-center text-sm text-primary underline">Back to incidents</Link>
      </>
    );
  }

  const report = getInvestigation(incident);
  const detected = Date.parse(incident.detectedAt);
  const end = Math.min(detected + 10 * 60_000, now);
  const series = metricSeries({
    base: services.find((s) => s.id === incident.serviceId)!,
    peak: applyFaults([incident]).find((s) => s.id === incident.serviceId)!,
    onset: detected, end, minutes: 30,
  });
  const related = logsBetween([incident], detected - 10 * 60_000, end).filter((l) => l.serviceId === incident.serviceId);
  const timeline = [
    { offset: 0, text: "Anomaly detected" },
    { offset: 1, text: "Investigation started" },
    ...(incident.investigation === "complete" || incident.investigation === "awaiting-approval" ? [{ offset: 15, text: "Hypotheses ranked" }] : []),
    ...(incident.resolvedMinutes !== undefined ? [{ offset: incident.resolvedMinutes * 60, text: "Resolved" }] : []),
  ];

  return (
    <>
      <Link href="/incidents" className="flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft aria-hidden className="size-3" /> Incidents</Link>
      <PageHeader title={incident.title} description={`${incident.id} · ${serviceName(incident.serviceId)} · ${dateTime(incident.detectedAt)}`}>
        <Status value={incident.severity} />
        <Status value={incident.status} />
        <Link href={`/investigations?incident=${incident.id}`} className={buttonVariants()}>Investigation <ArrowRight aria-hidden /></Link>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="AI investigation summary" className="xl:col-span-2" action={<Sim />}>
          <p className="text-sm leading-relaxed">{report.summary}</p>
          <p className="mt-3 text-sm text-muted-foreground"><span className="text-foreground">Impact: </span>{report.impact}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {blastRadius(incident.serviceId).map((s) => (
              <li key={s}><Link href={`/telemetry?service=${s}`} className="block rounded-md border px-3 py-1.5 text-xs hover:border-primary">{serviceName(s)}{s === incident.serviceId && " · origin"}</Link></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Timeline">
          <ol className="space-y-3 border-l pl-4">
            {timeline.map((t) => (
              <li key={t.text} className="relative text-sm">
                <span aria-hidden className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-primary" />
                <span className="font-mono text-xs text-muted-foreground">{clock(incident.detectedAt, t.offset)}</span>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Tabs defaultValue="logs">
        <TabsList>
          {["logs", "metrics", "traces", "deployments"].map((v) => <TabsTrigger key={v} value={v} className="capitalize">{v}</TabsTrigger>)}
        </TabsList>
        <TabsContent value="logs"><LogViewer entries={related} /></TabsContent>
        <TabsContent value="metrics">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="p95 latency" hint="around detection"><Chart label="Latency around detection" x="time" unit="ms" data={series} series={[{ key: "latency", label: "Latency", color: "var(--chart-1)" }]} /></Panel>
            <Panel title="Error rate" hint="around detection"><Chart label="Error rate around detection" x="time" unit="%" data={series} series={[{ key: "errorRate", label: "Errors", color: "var(--chart-4)" }]} /></Panel>
          </div>
        </TabsContent>
        <TabsContent value="traces"><TraceWaterfall trace={traceFor(incident.serviceId, detected, incident)} /></TabsContent>
        <TabsContent value="deployments">
          <Panel title="Deployment and config events" action={<Sim />}>
            <p className="text-sm">{faults[incident.kind].change}</p>
          </Panel>
        </TabsContent>
      </Tabs>
    </>
  );
}
