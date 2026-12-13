"use client";

import { useSyncExternalStore } from "react";
import { Inbox } from "lucide-react";
import { cn } from "cn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export function PageHeader({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Panel({ title, hint, action, className, children }: { title?: string; hint?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-lg border bg-card", className)}>
      {title && (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
          <h2 className="text-sm font-medium">
            {title}
            {hint && <span className="ml-2 text-xs font-normal text-muted-foreground">{hint}</span>}
          </h2>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

const tones: Record<string, string> = {
  critical: "text-destructive", down: "text-destructive", failed: "text-destructive", rejected: "text-destructive", ERROR: "text-destructive",
  high: "text-warning", degraded: "text-warning", mitigating: "text-warning", pending: "text-warning", WARN: "text-warning", "awaiting-approval": "text-warning",
  healthy: "text-success", resolved: "text-success", success: "text-success", complete: "text-success", completed: "text-success",
  open: "text-primary", running: "text-primary", active: "text-primary", medium: "text-primary", INFO: "text-primary",
};

export const tone = (value: string) => tones[value] ?? "text-muted-foreground";

/** Status is always a dot plus a word, so it never relies on colour alone. */
export function Status({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-xs capitalize", tone(value), className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {value.replace("-", " ").toLowerCase()}
    </span>
  );
}

export function Stat({ label, value, hint, className }: { label: string; value: React.ReactNode; hint?: string; className?: string }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-2xl tabular-nums", className)}>{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Sim({ children = "Simulated" }: { children?: React.ReactNode }) {
  return <span className="rounded border border-warning/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warning">{children}</span>;
}

export function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-10 text-center">
      <Inbox aria-hidden className="size-5 text-muted-foreground" />
      <p className="text-sm">{title}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function Pick({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <Select items={options} value={value} onValueChange={(v) => v && onChange(v as string)}>
      <SelectTrigger aria-label={label} className="min-w-32 max-w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="w-auto">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const subscribe = () => () => {};

/** Charts need a measured DOM, so show a skeleton until mounted. */
export function ClientOnly({ height, children }: { height: number; children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return <div style={{ height }}>{mounted ? children : <Skeleton className="size-full" />}</div>;
}
