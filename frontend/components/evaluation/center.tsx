"use client";

import { Chart } from "@/components/common/charts";
import { PageHeader, Panel, Sim, Stat } from "@/components/common/ui";
import { evaluation } from "@/data/mock/platform";

export function EvaluationCenter() {
  return (
    <>
      <PageHeader title="Evaluation Center" description="How root-cause quality will be measured"><Sim>Illustrative values</Sim></PageHeader>
      <p className="rounded-md border border-warning/30 bg-warning/5 px-4 py-2 text-sm text-warning">No benchmark has been run yet. Every number on this page is a placeholder, not a measured result.</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {evaluation.metrics.map((m) => <Stat key={m.label} {...m} />)}
      </div>
      <Panel title="Agent against deterministic baseline" hint="Top-1 accuracy by fault type" action={<Sim>Illustrative</Sim>}>
        <Chart label="Top-1 accuracy of the agent and the rules baseline by fault type" height={280} type="bar" x="fault" unit="%" data={evaluation.comparison}
          series={[{ key: "agent", label: "Agent", color: "var(--chart-1)" }, { key: "baseline", label: "Rules baseline", color: "var(--chart-5)" }]} />
      </Panel>
    </>
  );
}
