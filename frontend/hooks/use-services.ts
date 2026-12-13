"use client";

import { faults } from "@/data/mock/faults";
import { blastRadius, services } from "@/data/mock/services";
import { useEnvironment } from "@/hooks/use-environment";
import type { Service } from "@/types";

/** Seed service state, or the effect of the running scenario in its place. */
export function useServices(): Service[] {
  const { activeFault } = useEnvironment();
  if (!activeFault) return services;
  const origin = faults[activeFault].serviceId;
  const affected = new Set(blastRadius(origin));
  return services.map((s): Service => {
    if (s.id === origin) return { ...s, health: "down", errorRate: 16.4, latencyMs: Math.max(s.latencyMs, 3200) };
    if (affected.has(s.id)) return { ...s, health: "degraded", errorRate: 5.8, latencyMs: Math.max(s.latencyMs, 900) };
    return { ...s, health: "healthy", errorRate: Math.min(s.errorRate, 0.6), latencyMs: Math.min(s.latencyMs, 240) };
  });
}
