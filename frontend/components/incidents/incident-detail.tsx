"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Chart } from "@/components/common/charts";
import { PageHeader, Panel, Sim, Status } from "@/components/common/ui";
import { LogViewer } from "@/components/telemetry/log-viewer";
import { TraceWaterfall } from "@/components/telemetry/trace-waterfall";
import { faults } from "@/data/mock/faults";
import { getInvestigation } from "@/data/mock/investigations";
import { blastRadius, serviceName, services } from "@/data/mock/services";
import { logs, metricSeries, traces } from "@/data/mock/telemetry";
import { clock, dateTime } from "@/lib/format";
import type { Incident } from "@/types";

export function IncidentDetail({ incident }: { incident: Incident }) {
  const report = getInvestigation(incident);
  const radius = blastRadius(incident.serviceId);
  const series = metricSeries(services.find((s) => s.id === incident.serviceId)!, 60);
  const related = logs.filter((l) => l.serviceId === incident.serviceId);
  const trace = traces.find((t) => t.spans.some((s) => s.serviceId === incident.serviceId));
  const timeline = [
    { offset: 0, text: "Anomaly detected" },
    { offset: 1, text: "Investigation started" },
    { offset: 15, text: "Hypotheses ranked" },
    ...(incident.resolvedMinutes ? [{ offset: incident.resolvedMinutes * 60, text: "Resolved" }] : []),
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
            {radius.map((id) => (
              <li key={id}><Link href={`/telemetry?service=${id}`} className="block rounded-md border px-3 py-1.5 text-xs hover:border-primary">{serviceName(id)}{id === incident.serviceId && " · origin"}</Link></li>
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
            <Panel title="p95 latency"><Chart label="Latency over the last hour" x="time" unit="ms" data={series} series={[{ key: "latency", label: "Latency", color: "var(--chart-1)" }]} /></Panel>
            <Panel title="Error rate"><Chart label="Error rate over the last hour" x="time" unit="%" data={series} series={[{ key: "errorRate", label: "Errors", color: "var(--chart-4)" }]} /></Panel>
          </div>
        </TabsContent>
        <TabsContent value="traces">
          {trace ? <TraceWaterfall trace={trace} /> : <p className="py-8 text-center text-sm text-muted-foreground">No sample trace includes this service.</p>}
        </TabsContent>
        <TabsContent value="deployments">
          <Panel title="Deployment and config events" action={<Sim />}>
            <p className="text-sm">{faults[incident.kind].change}</p>
          </Panel>
        </TabsContent>
      </Tabs>
    </>
  );
}
