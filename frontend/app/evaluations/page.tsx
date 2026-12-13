import type { Metadata } from "next";
import { EvaluationCenter } from "@/components/evaluation/center";

export const metadata: Metadata = { title: "Evaluations" };

export default function Page() {
  return <EvaluationCenter />;
}
