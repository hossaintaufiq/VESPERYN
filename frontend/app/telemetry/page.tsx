import type { Metadata } from "next";
import { Explorer } from "@/components/telemetry/explorer";

export const metadata: Metadata = { title: "Telemetry Explorer" };

export default async function Page({ searchParams }: PageProps<"/telemetry">) {
  const { service } = await searchParams;
  const id = typeof service === "string" ? service : undefined;
  return <Explorer key={id} initialService={id} />;
}
