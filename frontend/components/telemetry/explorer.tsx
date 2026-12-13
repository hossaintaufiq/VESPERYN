"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Chart } from "@/components/common/charts";
import { Empty, PageHeader, Panel, Pick, Sim } from "@/components/common/ui";
import { serviceName, services } from "@/data/mock/services";
import { logsBetween, now, traceFor } from "@/data/mock/telemetry";
import { useEnvironment } from "@/hooks/use-environment";
import { useServices } from "@/hooks/use-services";
import { LogViewer } from "./log-viewer";
import { TraceWaterfall } from "./trace-waterfall";

export function Explorer({ initialService = "all" }: { initialService?: string }) {
  const [service, setService] = useState(initialService);
  const [minutes, setMinutes] = useState("15");
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const [traceQuery, setTraceQuery] = useState("");
  const [outcome, setOutcome] = useState("all");
  const { incidents } = useEnvironment();
  const { services: current, series: seriesFor } = useServices();

  const from = now - Number(minutes) * 60_000;
  const serviceId = service === "all" ? (current.find((s) => s.health === "down")?.id ?? "api-gateway") : service;
  const series = seriesFor(serviceId, Number(minutes));
  const entries = logsBetween(incidents, from, now).filter((l) =>
    (service === "all" || l.serviceId === service) &&
    (level === "all" || l.level === level) &&
    `${l.message} ${l.traceId}`.toLowerCase().includes(query.toLowerCase()));

  // Six sample requests spread across the selected window.
  const open = incidents.filter((i) => i.status !== "resolved");
  const traces = Array.from({ length: 6 }, (_, i) => {
    const at = now - Math.round(((i + 0.5) * (now - from)) / 6);
    const target = service !== "all" ? service : (open[i % Math.max(open.length, 1)]?.serviceId ?? services[i].id);
    const incident = i % 2 === 0 || service === "all" ? open.find((x) => x.serviceId === target && Date.parse(x.detectedAt) <= at) : undefined;
    return traceFor(target, at, incident);
  }).filter((t) =>
    (outcome === "all" || t.spans.some((s) => s.status === "error")) &&
    `${t.id} ${t.spans.map((s) => serviceName(s.serviceId)).join(" ")}`.toLowerCase().includes(traceQuery.toLowerCase()));

  return (
    <>
      <PageHeader title="Telemetry Explorer" description="Logs, metrics and traces"><Sim /></PageHeader>
      <div className="flex flex-wrap gap-2">
        <Pick label="Service" value={service} onChange={setService} options={[{ value: "all", label: "All services" }, ...services.map((s) => ({ value: s.id, label: s.name }))]} />
        <Pick label="Time range" value={minutes} onChange={setMinutes} options={[{ value: "5", label: "Last 5 minutes" }, { value: "15", label: "Last 15 minutes" }, { value: "60", label: "Last hour" }]} />
      </div>
      <Tabs defaultValue="logs">
        <TabsList>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="traces">Traces</TabsTrigger>
        </TabsList>
        <TabsContent value="logs" className="space-y-2">
          <div className="flex flex-wrap gap-2 pt-2">
            <Input className="w-full sm:w-72" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search message or trace ID" aria-label="Search logs" />
            <Pick label="Level" value={level} onChange={setLevel} options={["all", "ERROR", "WARN", "INFO"].map((v) => ({ value: v, label: v === "all" ? "All levels" : v }))} />
            <span className="self-center text-xs text-muted-foreground" data-testid="line-count">{entries.length} lines</span>
          </div>
          <LogViewer entries={entries} />
        </TabsContent>
        <TabsContent value="metrics">
          <p className="py-2 text-xs text-muted-foreground">Showing {serviceName(serviceId)}</p>
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="p95 latency"><Chart label="Latency" x="time" unit="ms" data={series} series={[{ key: "latency", label: "Latency", color: "var(--chart-1)" }]} /></Panel>
            <Panel title="Error rate"><Chart label="Error rate" x="time" unit="%" data={series} series={[{ key: "errorRate", label: "Errors", color: "var(--chart-4)" }]} /></Panel>
            <Panel title="Throughput" hint="req/s"><Chart label="Requests per second" type="bar" x="time" data={series} series={[{ key: "throughput", label: "Requests", color: "var(--chart-2)" }]} /></Panel>
          </div>
        </TabsContent>
        <TabsContent value="traces" className="space-y-3">
          <div className="flex flex-wrap gap-2 pt-2">
            <Input className="w-full sm:w-72" value={traceQuery} onChange={(e) => setTraceQuery(e.target.value)} placeholder="Search trace ID or service" aria-label="Search traces" />
            <Pick label="Outcome" value={outcome} onChange={setOutcome} options={[{ value: "all", label: "All traces" }, { value: "error", label: "Failed only" }]} />
          </div>
          {traces.map((t) => <TraceWaterfall key={`${t.id}-${t.at}`} trace={t} />)}
          {!traces.length && <Empty title="No traces match" hint="Change the search, outcome or service." />}
        </TabsContent>
      </Tabs>
    </>
  );
}
