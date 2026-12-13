import type { Metadata } from "next";
import { Workspace } from "@/components/investigation/workspace";

export const metadata: Metadata = { title: "Investigations" };

export default async function Page({ searchParams }: PageProps<"/investigations">) {
  const { incident } = await searchParams;
  const id = typeof incident === "string" ? incident : undefined;
  return <Workspace key={id} initialId={id} />;
}
