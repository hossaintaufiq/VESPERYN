"use client";

import "@xyflow/react/dist/style.css";
import Link from "next/link";
import { useState } from "react";
import { Background, Controls, Handle, Position, ReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { cn } from "cn";
import { Chart } from "@/components/common/charts";
import { ClientOnly, PageHeader, Panel, Sim, Status } from "@/components/common/ui";
import { faults } from "@/data/mock/faults";
import { dependencies } from "@/data/mock/services";
import { ERROR_SLO, LATENCY_SLO } from "@/data/mock/settings";
import { useEnvironment } from "@/hooks/use-environment";
import { useServices } from "@/hooks/use-services";
import { ms } from "@/lib/format";
import type { Service } from "@/types";

const positions: Record<string, [number, number]> = {
  "api-gateway": [0, 180], "checkout-api": [280, 80], "inventory-service": [580, 260],
  "payment-service": [580, 0], postgres: [890, 170], redis: [890, 340],
  "payment-provider": [890, 0], "notification-worker": [580, 430],
};

type ServiceNode = Node<{ service: Service; affected: boolean }, "service">;

function NodeCard({ data: { service: s, affected }, selected }: NodeProps<ServiceNode>) {
  return (
    <div className={cn("w-52 rounded-lg border bg-card p-3 text-xs", affected && "border-destructive/70", selected && "ring-2 ring-primary")}>
      <Handle type="target" position={Position.Left} />
      <p className="truncate text-sm font-medium">{s.name}</p>
      <Status value={s.health} />
      <dl className="mt-2 grid grid-cols-2 gap-x-3 border-t pt-2 font-mono">
        {[["lat", ms(s.latencyMs)], ["err", `${s.errorRate}%`]].map(([k, v]) => (
          <div key={k} className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      {s.kind !== "external" && ([["cpu", s.cpu], ["mem", s.memory]] as const).map(([k, v]) => (
        <div key={k} className="mt-1 flex items-center gap-2 font-mono">
          <span className="w-6 text-muted-foreground">{k}</span>
          <span className="h-1 flex-1 rounded-full bg-muted"><span className={cn("block h-full rounded-full", v > 85 ? "bg-destructive" : v > 70 ? "bg-warning" : "bg-success")} style={{ width: `${v}%` }} /></span>
          <span className="w-8 text-right">{v}%</span>
        </div>
      ))}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { service: NodeCard };

export function ServiceMap() {
  const { pending, incidents, settings } = useEnvironment();
  const [selected, setSelected] = useState("payment-service");

  const { services: shown, series } = useServices();
  const open = incidents.filter((i) => i.status !== "resolved").length;
  const bad = new Set(shown.filter((s) => s.health !== "healthy").map((s) => s.id));
  const nodes: ServiceNode[] = shown.map((s) => ({
    id: s.id, type: "service", position: { x: positions[s.id][0], y: positions[s.id][1] },
    data: { service: s, affected: bad.has(s.id) }, selected: s.id === selected, ariaLabel: `${s.name}, ${s.health}`,
  }));
  const edges = dependencies.map((d) => ({
    id: `${d.from}-${d.to}`, source: d.from, target: d.to, animated: true,
    style: { stroke: bad.has(d.from) && bad.has(d.to) ? "var(--destructive)" : "var(--chart-5)" },
  }));
  const current = shown.find((s) => s.id === selected)!;

  return (
    <>
      <PageHeader title="Service Topology" description={pending ? `Injecting: ${faults[pending.kind].name}` : open ? `${open} unresolved ${open === 1 ? "incident" : "incidents"}. Red marks affected services.` : "All services healthy"}><Sim /></PageHeader>
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="h-[34rem] min-w-0 overflow-hidden rounded-lg border bg-background">
          <ClientOnly height={542}>
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodeClick={(_, n) => setSelected(n.id)}
              onNodesChange={(changes) => shown.forEach((s) => changes.getForNode(s.id).some((c) => c.type === "select" && c.selected) && setSelected(s.id))}
              forceColorMode="dark" fitView minZoom={0.3} nodesConnectable={false}>
              <Background gap={32} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </ClientOnly>
        </div>
        <Panel title={current.name} action={<Status value={current.health} />}>
          <dl className="grid grid-cols-3 gap-2 text-center font-mono text-sm">
            {[["Latency", ms(current.latencyMs)], ["Errors", `${current.errorRate}%`], ["req/s", current.rps]].map(([k, v]) => (
              <div key={k} className="rounded-md border py-2"><dt className="text-xs text-muted-foreground">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <ul className="mt-3 space-y-1 text-xs">
            {([["Latency", current.latencyMs, settings[LATENCY_SLO], "ms"], ["Error rate", current.errorRate, settings[ERROR_SLO], "%"]] as const).map(([name, value, limit, unit]) => (
              <li key={name} className={value > Number(limit) ? "text-destructive" : "text-success"}>{name} SLO {value > Number(limit) ? "breached" : "met"} (limit {String(limit)}{unit})</li>
            ))}
          </ul>
          <p className="mb-1 mt-4 text-xs text-muted-foreground">p95 latency, last hour</p>
          <Chart label={`${current.name} latency`} height={140} x="time" data={series(current.id, 60)} series={[{ key: "latency", label: "Latency", color: "var(--chart-1)" }]} />
          <Link href={`/telemetry?service=${current.id}`} className="mt-3 block text-sm text-primary hover:underline">Open telemetry</Link>
        </Panel>
      </div>
    </>
  );
}
