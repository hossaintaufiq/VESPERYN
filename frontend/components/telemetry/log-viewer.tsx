"use client";

import { useState } from "react";
import { Empty, tone } from "@/components/common/ui";
import { clock } from "@/lib/format";
import type { LogEntry } from "@/types";

export function LogViewer({ entries }: { entries: LogEntry[] }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!entries.length) return <Empty title="No log lines" hint="Widen the time range or clear the search." />;
  return (
    <ul className="max-h-[28rem] overflow-y-auto rounded-lg border bg-[#05070c] p-2 font-mono text-xs">
      {entries.map((l) => {
        const key = `${l.at}-${l.serviceId}-${l.message}`;
        return (
          <li key={key}>
            <button type="button" aria-expanded={open === key} onClick={() => setOpen(open === key ? null : key)} className="flex w-full gap-3 rounded px-2 py-1 text-left hover:bg-muted">
              <span className="text-muted-foreground">{clock(l.at)}</span>
              <span className={`w-10 shrink-0 ${tone(l.level)}`}>{l.level}</span>
              <span className="hidden w-36 shrink-0 truncate text-success sm:inline">{l.serviceId}</span>
              <span className="truncate">{l.message}</span>
            </button>
            {open === key && <pre className="mx-2 mb-1 whitespace-pre-wrap break-all rounded border p-2 text-muted-foreground">{JSON.stringify(l, null, 2)}</pre>}
          </li>
        );
      })}
    </ul>
  );
}
