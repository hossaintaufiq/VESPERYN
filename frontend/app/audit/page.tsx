import type { Metadata } from "next";
import { AuditTable } from "@/components/audit/audit-table";

export const metadata: Metadata = { title: "Audit Logs" };

export default function Page() {
  return <AuditTable />;
}
