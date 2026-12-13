"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Chart } from "@/components/common/charts";
import { PageHeader, Panel, Pick, Stat, Status } from "@/components/common/ui";
import { getInvestigation } from "@/data/mock/investigations";
import { overview } from "@/data/mock/platform";
import { useEnvironment } from "@/hooks/use-environment";
import { useServices } from "@/hooks/use-services";
import { clock, dateTime } from "@/lib/format";
import { LiveFeed } from "./live-feed";

const healthBar = { healthy: "bg-success", degraded: "bg-warning", down: "bg-destructive" };

export function Overview() {
  const [range, setRange] = useState("7");
  const { services } = useServices();
  const { incidents, audit } = useEnvironment();
  const active = incidents.filter((i) => i.status !== "resolved");
  const rank = { critical: 0, high: 1, medium: 2, low: 3 };
  const top = [...active].sort((a, b) => rank[a.severity] - rank[b.severity] || b.detectedAt.localeCompare(a.detectedAt))[0];
  const counts = (["healthy", "degraded", "down"] as const).map((h) => ({ h, n: services.filter((s) => s.health === h).length }));

  return (
    <>
      <PageHeader title="Overview" description="Observe. Investigate. Understand. Resolve." />

      <section aria-label="Priority incident" className={`relative overflow-hidden rounded-lg border bg-card ${top ? "border-destructive/30" : "border-success/30"}`}>
        {/* Optional local art; the panel reads fine without it. */}
        <div aria-hidden className="absolute inset-y-0 right-0 hidden w-2/5 bg-cover bg-center opacity-50 [mask-image:linear-gradient(to_right,transparent,black)] md:block" style={{ backgroundImage: "url(/brand/owl.jpg)" }} />
        <div className="relative space-y-2 p-5 md:max-w-[62%]">
          {top ? (
            <>
              <div className="flex flex-wrap items-center gap-3"><Status value={top.severity} /><span className="font-mono text-xs text-muted-foreground">{top.id} · {dateTime(top.detectedAt)}</span></div>
              <h2 className="text-lg font-semibold">{top.title}</h2>
              <p className="text-sm text-muted-foreground">{getInvestigation(top).summary}</p>
              <Link href={`/investigations?incident=${top.id}`} className={buttonVariants({ size: "lg" })}>Open investigation <ArrowRight aria-hidden /></Link>
            </>
          ) : (
            <>
              <Status value="healthy" />
              <h2 className="text-lg font-semibold">All clear</h2>
              <p className="text-sm text-muted-foreground">No unresolved incidents. Inject a fault to watch Vesperyn respond.</p>
              <Link href="/scenarios" className={buttonVariants({ size: "lg" })}>Open Scenario Lab <ArrowRight aria-hidden /></Link>
            </>
          )}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Active incidents" value={active.length} />
        <Stat label="Critical alerts" value={active.filter((i) => i.severity === "critical").length} className="text-destructive" />
        <Stat label="Services monitored" value={services.length} />
        <Stat label="MTTD" value={`${overview.mttdSeconds}s`} hint="Illustrative" />
        <Stat label="MTTR" value={`${overview.mttrMinutes}m`} hint="Illustrative" />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Incident trend" className="xl:col-span-2" action={<Pick label="Trend range" value={range} onChange={setRange} options={[{ value: "3", label: "Last 3 days" }, { value: "7", label: "Last 7 days" }]} />}>
          <Chart label="Incidents opened and resolved per day" type="bar" x="day" data={overview.trend.slice(-Number(range))} series={[{ key: "incidents", label: "Opened", color: "var(--chart-1)" }, { key: "resolved", label: "Resolved", color: "var(--chart-2)" }]} />
        </Panel>
        <Panel title="Service health">
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            {counts.map((c) => <span key={c.h} className={healthBar[c.h]} style={{ flex: c.n }} />)}
          </div>
          <ul className="mt-3 flex justify-between">{counts.map((c) => <li key={c.h} className="flex items-center gap-2"><Status value={c.h} /><span className="font-mono text-sm">{c.n}</span></li>)}</ul>
          <ul className="mt-4 divide-y text-sm">
            {services.filter((s) => s.health !== "healthy").map((s) => (
              <li key={s.id}><Link href={`/telemetry?service=${s.id}`} className="flex justify-between py-2 hover:text-primary"><span>{s.name}</span><span className="font-mono text-xs text-muted-foreground">{s.errorRate}% errors</span></Link></li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Recent incidents" action={<Link href="/incidents" className="text-xs text-primary hover:underline">View all</Link>}>
          <ul className="divide-y">
            {incidents.slice(0, 6).map((i) => (
              <li key={i.id}>
                <Link href={`/incidents/${i.id}`} className="flex items-center gap-3 py-2 text-sm hover:text-primary">
                  <span className="font-mono text-xs text-muted-foreground">{i.id}</span>
                  <span className="flex-1 truncate">{i.title}</span>
                  <Status value={i.severity} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Investigation activity" action={<Link href="/audit" className="text-xs text-primary hover:underline">Audit log</Link>}>
          <ul className="divide-y">
            {audit.slice(0, 6).map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="font-mono text-xs text-muted-foreground">{clock(e.time)}</span>
                <span className="flex-1 truncate">{e.action} <span className="text-muted-foreground">· {e.resource}</span></span>
                <Status value={e.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <LiveFeed />
    </>
  );
}
