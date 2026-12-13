"use client";

import { faults } from "@/data/mock/faults";
import { applyFaults, services } from "@/data/mock/services";
import { metricSeries, now } from "@/data/mock/telemetry";
import { useEnvironment } from "@/hooks/use-environment";
import type { Incident } from "@/types";

/** Current service health, derived from unresolved incidents and any scenario in flight. */
export function useServices() {
  const { incidents, pending } = useEnvironment();
  const open = incidents.filter((i) => i.status !== "resolved");
  const inFlight = pending && pending.stage > 0
    ? [{ serviceId: faults[pending.kind].serviceId, severity: "critical" as const, kind: pending.kind }]
    : [];
  const current = applyFaults([...open, ...inFlight]);

  const series = (serviceId: string, minutes: number) => {
    const base = services.find((s) => s.id === serviceId) ?? services[0];
    const live = current.find((s) => s.id === base.id)!;
    const started = open.filter((i: Incident) => i.serviceId === base.id).map((i) => Date.parse(i.detectedAt));
    const onset = started.length ? Math.min(...started) : now - 8 * 60_000;
    return metricSeries({ base, peak: live.health === "healthy" ? null : live, onset, end: now, minutes });
  };

  return { services: current, series };
}
