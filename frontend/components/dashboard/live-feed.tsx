"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, Sim, tone } from "@/components/common/ui";
import { logs } from "@/data/mock/telemetry";

export function LiveFeed() {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setOffset((o) => (o + 1) % logs.length), 2000);
    return () => clearInterval(timer);
  }, [paused]);

  const rows = Array.from({ length: 8 }, (_, i) => logs[(logs.length + i - offset) % logs.length]);

  return (
    <Panel title="Telemetry feed" action={
      <div className="flex items-center gap-2">
        <Sim />
        <Button variant="ghost" size="icon-sm" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume feed" : "Pause feed"}>
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </Button>
      </div>
    }>
      <ul className="space-y-1 font-mono text-xs">
        {rows.map((l, i) => (
          <li key={`${l.time}-${i}`} className="flex gap-2">
            <span className="text-muted-foreground">{l.time}</span>
            <span className={`w-10 shrink-0 ${tone(l.level)}`}>{l.level}</span>
            <span className="hidden w-36 shrink-0 truncate text-muted-foreground sm:inline">{l.serviceId}</span>
            <span className="truncate">{l.message}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
