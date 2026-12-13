import type { Metadata } from "next";
import { ServiceMap } from "@/components/topology/service-map";

export const metadata: Metadata = { title: "Service Topology" };

export default function Page() {
  return <ServiceMap />;
}
