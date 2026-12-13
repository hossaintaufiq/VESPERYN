"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, PageHeader, Panel, Pick, Status } from "@/components/common/ui";
import { serviceName, services } from "@/data/mock/services";
import { useEnvironment } from "@/hooks/use-environment";
import { dateTime, hoursAgo } from "@/lib/format";

const all = (label: string, values: string[], name = (v: string) => v.charAt(0).toUpperCase() + v.slice(1)) =>
  [{ value: "all", label }, ...values.map((v) => ({ value: v, label: name(v) }))];
const initial = { query: "", severity: "all", status: "all", service: "all", range: "all" };

export function IncidentList() {
  const { incidents } = useEnvironment();
  const [f, setF] = useState(initial);
  const set = (key: keyof typeof initial) => (value: string) => setF((s) => ({ ...s, [key]: value }));
  const rows = incidents.filter((i) =>
    `${i.id} ${i.title}`.toLowerCase().includes(f.query.toLowerCase()) &&
    (f.severity === "all" || i.severity === f.severity) &&
    (f.status === "all" || i.status === f.status) &&
    (f.service === "all" || i.serviceId === f.service) &&
    (f.range === "all" || hoursAgo(i.detectedAt) <= Number(f.range)));

  return (
    <>
      <PageHeader title="Incidents" description={`${rows.length} of ${incidents.length} incidents`} />
      <div className="flex flex-wrap gap-2">
        <Input className="w-full sm:w-64" placeholder="Filter by ID or title" aria-label="Filter by ID or title" value={f.query} onChange={(e) => set("query")(e.target.value)} />
        <Pick label="Severity" value={f.severity} onChange={set("severity")} options={all("All severities", ["critical", "high", "medium", "low"])} />
        <Pick label="Status" value={f.status} onChange={set("status")} options={all("All statuses", ["open", "mitigating", "resolved"])} />
        <Pick label="Service" value={f.service} onChange={set("service")} options={all("All services", services.map((s) => s.id), serviceName)} />
        <Pick label="Time range" value={f.range} onChange={set("range")} options={[{ value: "all", label: "Any time" }, { value: "24", label: "Last 24 hours" }, { value: "168", label: "Last 7 days" }, { value: "720", label: "Last 30 days" }]} />
        <Button variant="ghost" onClick={() => setF(initial)}>Clear</Button>
      </div>
      <Panel>
        <Table>
          <TableHeader>
            <TableRow>{["ID", "Title", "Severity", "Service", "Detected", "Status", "Investigation"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-mono text-xs">{i.id}</TableCell>
                <TableCell><Link href={`/incidents/${i.id}`} className="font-medium hover:text-primary hover:underline">{i.title}</Link></TableCell>
                <TableCell><Status value={i.severity} /></TableCell>
                <TableCell>{serviceName(i.serviceId)}</TableCell>
                <TableCell className="text-muted-foreground">{dateTime(i.detectedAt)}</TableCell>
                <TableCell><Status value={i.status} /></TableCell>
                <TableCell><Status value={i.investigation} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!rows.length && <Empty title="No incidents match" hint="Change or clear the filters." />}
      </Panel>
    </>
  );
}
