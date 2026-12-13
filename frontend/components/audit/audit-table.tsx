"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, PageHeader, Panel, Pick, Sim, Status } from "@/components/common/ui";
import { useEnvironment } from "@/hooks/use-environment";
import { dateTime } from "@/lib/format";

const categories = [
  { value: "all", label: "All events" }, { value: "investigation", label: "Investigation" }, { value: "tool", label: "Tool calls" },
  { value: "user", label: "User actions" }, { value: "approval", label: "Approvals" }, { value: "remediation", label: "Remediation" },
];

export function AuditTable() {
  const { audit } = useEnvironment();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const rows = audit.filter((e) => (category === "all" || e.category === category) && `${e.actor} ${e.action} ${e.resource}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <PageHeader title="Audit Logs" description="Who did what, to which resource"><Sim /></PageHeader>
      <div className="flex flex-wrap gap-2">
        <Input className="w-full sm:w-72" placeholder="Search actor, action or resource" aria-label="Search audit log" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Pick label="Category" value={category} onChange={setCategory} options={categories} />
      </div>
      <Panel>
        <Table>
          <TableHeader><TableRow>{["Time", "Category", "Actor", "Action", "Resource", "Status"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
          <TableBody>
            {rows.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-mono text-xs text-muted-foreground">{dateTime(e.time)}</TableCell>
                <TableCell className="capitalize">{e.category}</TableCell>
                <TableCell>{e.actor}</TableCell>
                <TableCell>{e.action}</TableCell>
                <TableCell className="font-mono text-xs">{e.resource}</TableCell>
                <TableCell><Status value={e.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!rows.length && <Empty title="No events match" hint="Change the category or search." />}
      </Panel>
    </>
  );
}
