"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Chart } from "@/components/common/charts";
import { PageHeader, Panel, Pick, Sim } from "@/components/common/ui";
import { serviceName, services } from "@/data/mock/services";
import { logs, metricSeries, traces } from "@/data/mock/telemetry";
import { useServices } from "@/hooks/use-services";
import { LogViewer } from "./log-viewer";
import { TraceWaterfall } from "./trace-waterfall";

export function Explorer({ initialService = "all" }: { initialService?: string }) {
  const [service, setService] = useState(initialService);
  const [minutes, setMinutes] = useState("15");
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const live = useServices();
  const serviceId = service === "all" ? "payment-service" : service;
  const series = metricSeries(live.find((s) => s.id === serviceId) ?? live[0], Number(minutes));
  // Seed logs are 11 seconds apart, newest first.
  const entries = logs.slice(0, Math.ceil((Number(minutes) * 60) / 11)).filter((l) =>
    (service === "all" || l.serviceId === service) &&
    (level === "all" || l.level === level) &&
    `${l.message} ${l.traceId}`.toLowerCase().includes(query.toLowerCase()));
  const matching = traces.filter((t) => service === "all" || t.spans.some((s) => s.serviceId === service));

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
            <span className="self-center text-xs text-muted-foreground">{entries.length} lines</span>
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
          {matching.map((t) => <TraceWaterfall key={t.id} trace={t} />)}
          {!matching.length && <p className="py-8 text-center text-sm text-muted-foreground">No sample trace includes this service.</p>}
        </TabsContent>
      </Tabs>
    </>
  );
}
