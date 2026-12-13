"use client";

import Link from "next/link";
import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, PageHeader, Panel, Sim, Status, tone } from "@/components/common/ui";
import { faults, scenarios } from "@/data/mock/faults";
import { serviceName } from "@/data/mock/services";
import { scenarioStages, useEnvironment } from "@/hooks/use-environment";
import { dateTime } from "@/lib/format";
import type { FaultKind } from "@/types";

export function ScenarioLab() {
  const { pending, incidents, runs, runScenario, reset } = useEnvironment();
  const activeFault = runs.find((r) => r.outcome === "active")?.kind;
  const raised = incidents.find((i) => i.fromScenario && i.status !== "resolved");
  const [selected, setSelected] = useState<FaultKind>("db-pool");
  const [confirm, setConfirm] = useState(false);
  const scenario = faults[selected];

  return (
    <>
      <PageHeader title="Scenario Lab" description="Fault injection, simulated in your browser. No infrastructure is touched.">
        <Sim />
        <Button variant="outline" onClick={reset} disabled={!activeFault}><RotateCcw aria-hidden /> Reset environment</Button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <ul className="grid content-start gap-2 sm:grid-cols-2">
          {scenarios.map((s) => (
            <li key={s.kind}>
              <button type="button" aria-pressed={selected === s.kind} onClick={() => setSelected(s.kind)} className="h-full w-full rounded-lg border bg-card p-3 text-left transition-colors hover:border-primary/60 aria-pressed:border-primary">
                <span className="flex items-start justify-between gap-2 text-sm font-medium">{s.name}{activeFault === s.kind && <Status value="active" />}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{serviceName(s.serviceId)} · {s.risk} risk</span>
              </button>
            </li>
          ))}
        </ul>
        <Panel title={scenario.name} className="h-fit xl:sticky xl:top-20">
          <p className="text-sm text-muted-foreground">{scenario.description}</p>
          <dl className="my-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Affected service</dt><dd className="text-right">{serviceName(scenario.serviceId)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Risk level</dt><dd className={`capitalize ${tone(scenario.risk)}`}>{scenario.risk}</dd></div>
          </dl>
          <Button className="w-full" onClick={() => setConfirm(true)} disabled={activeFault === selected}><Play aria-hidden /> {activeFault === selected ? "Running" : "Run scenario"}</Button>
          {pending && (
            <ol role="status" className="mt-3 space-y-1 text-sm">
              {scenarioStages.map((stage, i) => (
                <li key={stage} className={i <= pending.stage ? "text-primary" : "text-muted-foreground"}>{i < pending.stage ? "✓" : i === pending.stage ? "›" : "·"} {stage}</li>
              ))}
            </ol>
          )}
          {raised && (
            <div className="mt-3 space-y-1 text-sm">
              <Link href={`/investigations?incident=${raised.id}`} className="block text-primary hover:underline">Investigate {raised.id}</Link>
              <Link href="/topology" className="block text-primary hover:underline">See the effect on the topology</Link>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Execution history">
        {runs.length ? (
          <Table>
            <TableHeader><TableRow>{["Run", "Scenario", "Started", "Outcome"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {runs.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{r.id}</TableCell>
                  <TableCell>{faults[r.kind].name}</TableCell>
                  <TableCell className="text-muted-foreground">{dateTime(r.startedAt)}</TableCell>
                  <TableCell><Status value={r.outcome} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : <Empty title="No runs yet" hint="Pick a scenario and run it." />}
      </Panel>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogTitle>Run “{scenario.name}”?</DialogTitle>
          <DialogDescription>This only changes what this demo shows. It replaces any scenario already running.</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button onClick={() => { runScenario(selected); setConfirm(false); }}>Run simulation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
