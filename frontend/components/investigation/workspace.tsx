"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronDown, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Empty, PageHeader, Panel, Pick, Sim } from "@/components/common/ui";
import { getInvestigation } from "@/data/mock/investigations";
import { useEnvironment } from "@/hooks/use-environment";
import { usePlayback } from "@/hooks/use-playback";
import { clock } from "@/lib/format";
import type { Evidence, Hypothesis, Incident, RecommendedAction } from "@/types";

export function Workspace({ initialId }: { initialId?: string }) {
  const { incidents } = useEnvironment();
  const [picked, setId] = useState(initialId);
  const incident = incidents.find((i) => i.id === picked) ?? incidents.find((i) => i.status !== "resolved") ?? incidents[0];
  const id = incident.id;
  return (
    <>
      <PageHeader title="Investigation Center" description="Evidence first, then ranked hypotheses">
        <Sim />
        <Pick label="Incident" value={id} onChange={setId} options={incidents.map((i) => ({ value: i.id, label: `${i.id} · ${i.title}` }))} />
      </PageHeader>
      {incident.investigation === "queued" ? <Queued incident={incident} /> : <Run key={id} incident={incident} />}
    </>
  );
}

function Queued({ incident }: { incident: Incident }) {
  const { setInvestigation, record } = useEnvironment();
  return (
    <Panel>
      <Empty title={`${incident.id} is queued`} hint="The agent has not looked at this incident yet." />
      <Button className="mx-auto flex" onClick={() => { setInvestigation(incident.id, "running"); record("investigation", "Started investigation", incident.id); }}><Play aria-hidden /> Start investigation</Button>
    </Panel>
  );
}

function Run({ incident }: { incident: Incident }) {
  const report = getInvestigation(incident);
  const { steps } = report;
  const { setInvestigation, record } = useEnvironment();
  const play = usePlayback(steps.length, incident.investigation !== "running");
  const running = incident.investigation === "running";

  useEffect(() => {
    if (play.done && running) setInvestigation(incident.id, "awaiting-approval");
  }, [play.done, running, incident.id, setInvestigation]);
  const visible = steps.slice(0, play.count);
  const found = report.evidence.filter((e) => visible.some((s) => s.evidenceId === e.id));

  return (
    <>
      <Panel title={play.done ? "Investigation complete" : `Stage: ${visible[visible.length - 1].stage}`} hint={`${play.count} of ${steps.length}`} action={
        <div className="flex gap-1">
          {!play.done && <Button variant="ghost" size="sm" onClick={play.toggle}>{play.playing ? <><Pause aria-hidden /> Pause</> : <><Play aria-hidden /> Resume</>}</Button>}
          {!play.done && <Button variant="ghost" size="sm" onClick={play.skip}><SkipForward aria-hidden /> Skip</Button>}
          <Button variant="outline" size="sm" onClick={() => { play.replay(); record("investigation", "Replayed investigation", incident.id); }}><RotateCcw aria-hidden /> Replay</Button>
        </div>
      }>
        <ol className="grid grid-cols-4 gap-2 lg:grid-cols-8">
          {steps.map((s, i) => (
            <li key={s.stage} className="min-w-0 text-xs">
              <span aria-hidden className={`block h-1 rounded-full transition-colors ${i < play.count ? "bg-primary" : "bg-muted"}`} />
              <span className={`mt-1 flex items-center gap-1 ${i < play.count ? "" : "text-muted-foreground"}`}>
                {i < play.count && <Check aria-label="done" className="size-3 shrink-0 text-success" />}<span className="truncate">{s.stage}</span>
              </span>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Agent activity" action={<Sim />}>
            <div role="log" aria-live="polite" className="min-h-56 rounded-md bg-[#05070c] p-3 font-mono text-xs leading-6">
              {visible.map((s) => (
                <motion.p key={s.stage} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <span className="text-muted-foreground">&gt; [{clock(incident.detectedAt, s.offset)}]</span> {s.message}
                  {s.tool && <span className="block break-all pl-4 text-success">tool: {s.tool}()</span>}
                </motion.p>
              ))}
              {play.playing && <span aria-hidden className="inline-block h-3 w-1.5 animate-pulse bg-primary" />}
            </div>
          </Panel>
          <Panel title="Evidence collected" hint={`${found.length} items`}>
            {found.length ? <ul className="divide-y">{found.map((e) => <EvidenceItem key={e.id} evidence={e} />)}</ul> : <Empty title="No evidence yet" hint="The agent is still querying." />}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Root-cause hypotheses" hint="ranked">
            {play.done ? (
              <ol className="space-y-3">{report.hypotheses.map((h, i) => <HypothesisCard key={h.id} hypothesis={h} rank={i + 1} evidence={report.evidence} />)}</ol>
            ) : <Empty title="Waiting for evidence" hint="Hypotheses appear when collection finishes." />}
          </Panel>
          {play.done && (
            <>
              <Panel title="Recommended next steps">
                <ul className="space-y-3">{report.actions.map((a) => <Action key={a.id} incidentId={incident.id} resolved={incident.status === "resolved"} action={a} />)}</ul>
              </Panel>
              <Panel title="Unknowns and limitations">
                <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">{report.unknowns.map((u) => <li key={u}>{u}</li>)}</ul>
              </Panel>
              <Link href={`/incidents/${incident.id}`} className="text-sm text-primary hover:underline">Open incident {incident.id}</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function EvidenceItem({ evidence: e }: { evidence: Evidence }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-start gap-3 py-2 text-left text-sm hover:text-primary">
        <span className="font-mono text-xs text-primary">{e.id}</span>
        <span className="min-w-0 flex-1 break-words">{e.summary}</span>
        <span className="text-xs text-muted-foreground">{e.source}</span>
        <ChevronDown aria-hidden className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="pb-2 pl-8 text-xs text-muted-foreground">{e.detail}</p>}
    </li>
  );
}

function HypothesisCard({ hypothesis: h, rank, evidence }: { hypothesis: Hypothesis; rank: number; evidence: Evidence[] }) {
  const [open, setOpen] = useState(rank === 1);
  return (
    <li className={`rounded-md border p-3 ${rank === 1 ? "border-primary/50" : ""}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full text-left">
        <span className="flex justify-between gap-3 text-sm"><span>{rank}. {h.title}</span><span className="font-mono">{h.confidence}%</span></span>
        <span role="meter" aria-label="Confidence" aria-valuenow={h.confidence} aria-valuemin={0} aria-valuemax={100} className="mt-2 block h-1 rounded-full bg-muted">
          <span className={`block h-full rounded-full ${rank === 1 ? "bg-primary" : "bg-muted-foreground"}`} style={{ width: `${h.confidence}%` }} />
        </span>
      </button>
      {open && (
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div>
            <p className="text-success">Supporting</p>
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {h.supporting.map((id) => <li key={id} className="break-words">{id}: {evidence.find((e) => e.id === id)?.summary}</li>)}
              {!h.supporting.length && <li>None found.</li>}
            </ul>
          </div>
          <div>
            <p className="text-destructive">Contradicting</p>
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {h.contradicting.map((c) => <li key={c}>{c}</li>)}
              {!h.contradicting.length && <li>None found so far.</li>}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}

function Action({ incidentId, resolved, action }: { incidentId: string; resolved: boolean; action: RecommendedAction }) {
  const { decisions, decide } = useEnvironment();
  const [open, setOpen] = useState(false);
  const key = `${incidentId}:${action.id}`;
  const decision = decisions[key];
  const choose = (d: "approved" | "rejected") => {
    decide(key, d, incidentId);
    setOpen(false);
  };
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <div className="min-w-0 flex-1">
        <p>{action.title}</p>
        <p className="text-xs text-muted-foreground">{action.detail}</p>
      </div>
      {action.changesState && (decision
        ? <span className={`text-xs ${decision === "approved" ? "text-success" : "text-destructive"}`}>{decision === "approved" ? "Approved (simulated)" : "Rejected"}</span>
        : resolved
        ? <span className="text-xs text-muted-foreground">Incident resolved</span>
        : <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Review</Button>)}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Approve remediation?</DialogTitle>
          <DialogDescription>{action.title} This is a simulation: nothing runs on any system, and only the audit log changes.</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => choose("rejected")}>Reject</Button>
            <Button onClick={() => choose("approved")}>Approve (simulated)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </li>
  );
}
