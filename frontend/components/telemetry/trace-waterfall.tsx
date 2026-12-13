"use client";

import { useState } from "react";
import { Panel, Status } from "@/components/common/ui";
import { serviceName } from "@/data/mock/services";
import { clock, ms } from "@/lib/format";
import type { Trace } from "@/types";

const bar = { ok: "bg-primary", slow: "bg-warning", error: "bg-destructive" };
const health = { ok: "healthy", slow: "degraded", error: "failed" };

export function TraceWaterfall({ trace }: { trace: Trace }) {
  const [selected, setSelected] = useState<string | null>(null);
  const span = trace.spans.find((s) => s.id === selected);
  return (
    <Panel title={`Trace ${trace.id}`} hint={`${clock(trace.at)} · ${trace.spans.length} spans · ${ms(trace.durationMs)}`}>
      <div className="overflow-x-auto">
        <ul className="min-w-[560px]">
          {trace.spans.map((s) => (
            <li key={s.id}>
              <button type="button" aria-pressed={selected === s.id} onClick={() => setSelected(selected === s.id ? null : s.id)} className="grid w-full grid-cols-[16rem_1fr_4.5rem] items-center gap-3 rounded py-1.5 text-left text-xs hover:bg-muted aria-pressed:bg-muted">
                <span className="truncate" style={{ paddingLeft: s.depth * 14 + 4 }}>
                  {serviceName(s.serviceId)} <span className="text-muted-foreground">{s.operation}</span>
                </span>
                <span className="relative h-2.5">
                  <span className={`absolute inset-y-0 rounded-sm ${bar[s.status]}`} style={{ left: `${(s.startMs / trace.durationMs) * 100}%`, width: `${Math.max((s.durationMs / trace.durationMs) * 100, 0.6)}%` }} />
                </span>
                <span className="pr-1 text-right font-mono">{ms(s.durationMs)}{s.status !== "ok" && <span className="sr-only"> {s.status}</span>}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {span && (
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 border-t pt-3 text-xs">
          {[["Service", serviceName(span.serviceId)], ["Operation", span.operation], ["Starts at", ms(span.startMs)], ["Duration", ms(span.durationMs)]].map(([k, v]) => (
            <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{v}</dd></div>
          ))}
          <div><dt className="text-muted-foreground">Status</dt><dd><Status value={health[span.status]} /></dd></div>
        </dl>
      )}
    </Panel>
  );
}
