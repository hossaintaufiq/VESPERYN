import type { Metadata } from "next";
import { ScenarioLab } from "@/components/scenarios/lab";

export const metadata: Metadata = { title: "Scenario Lab" };

export default function Page() {
  return <ScenarioLab />;
}
