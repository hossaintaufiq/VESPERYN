import type { Metadata } from "next";
import { Intelligence } from "@/components/evaluation/intelligence";

export const metadata: Metadata = { title: "AI Intelligence" };

export default function Page() {
  return <Intelligence />;
}
