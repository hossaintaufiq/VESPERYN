import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IncidentDetail } from "@/components/incidents/incident-detail";
import { getIncident, incidents } from "@/data/mock/incidents";

export const generateStaticParams = () => incidents.map((i) => ({ id: i.id }));

export async function generateMetadata({ params }: PageProps<"/incidents/[id]">): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function Page({ params }: PageProps<"/incidents/[id]">) {
  const incident = getIncident((await params).id);
  if (!incident) notFound();
  return <IncidentDetail incident={incident} />;
}
