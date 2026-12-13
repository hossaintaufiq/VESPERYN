import type { Metadata } from "next";
import { IncidentDetail } from "@/components/incidents/incident-detail";
import { incidents } from "@/data/mock/incidents";

export const generateStaticParams = () => incidents.map((i) => ({ id: i.id }));

export async function generateMetadata({ params }: PageProps<"/incidents/[id]">): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function Page({ params }: PageProps<"/incidents/[id]">) {
  return <IncidentDetail id={(await params).id} />;
}
