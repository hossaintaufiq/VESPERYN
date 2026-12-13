"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { auditEvents, scenarioHistory } from "@/data/mock/platform";
import { NOW } from "@/lib/format";
import type { AuditEvent, FaultKind, ScenarioRun } from "@/types";

type Decision = "approved" | "rejected";

interface Environment {
  activeFault: FaultKind | null;
  runs: ScenarioRun[];
  audit: AuditEvent[];
  decisions: Record<string, Decision>;
  runScenario: (kind: FaultKind) => void;
  reset: () => void;
  decide: (key: string, decision: Decision, resource: string) => void;
  record: (action: string, resource: string) => void;
}

const Context = createContext<Environment | null>(null);

/** In-memory state for the simulation. A reload restores the seed data. */
export function EnvironmentProvider({ children }: { children: React.ReactNode }) {
  const [activeFault, setActiveFault] = useState<FaultKind | null>(null);
  const [runs, setRuns] = useState(scenarioHistory);
  const [audit, setAudit] = useState(auditEvents);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const add = useCallback((event: Omit<AuditEvent, "id" | "time" | "actor">) => {
    setAudit((all) => [
      { id: `AUD-${513 + all.length - auditEvents.length}`, time: NOW.toISOString(), actor: "demo.operator", ...event },
      ...all,
    ]);
  }, []);

  const value = useMemo<Environment>(() => {
    const closeActive = (all: ScenarioRun[]) => all.map((r) => (r.outcome === "active" ? { ...r, outcome: "reset" as const } : r));
    return {
      activeFault,
      runs,
      audit,
      decisions,
      runScenario(kind) {
        setActiveFault(kind);
        setRuns((all) => [{ id: `RUN-${19 + all.length - scenarioHistory.length}`, kind, startedAt: NOW.toISOString(), outcome: "active" }, ...closeActive(all)]);
        add({ category: "user", action: "Ran scenario (simulated)", resource: kind, status: "success" });
      },
      reset() {
        setActiveFault(null);
        setRuns(closeActive);
        add({ category: "user", action: "Reset environment (simulated)", resource: "local", status: "success" });
      },
      decide(key, decision, resource) {
        setDecisions((d) => ({ ...d, [key]: decision }));
        add({ category: "approval", action: `${decision === "approved" ? "Approved" : "Rejected"} remediation (simulated)`, resource, status: decision === "approved" ? "success" : "rejected" });
      },
      record: (action, resource) => add({ category: "user", action, resource, status: "success" }),
    };
  }, [activeFault, runs, audit, decisions, add]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useEnvironment() {
  const value = useContext(Context);
  if (!value) throw new Error("useEnvironment must be used inside EnvironmentProvider");
  return value;
}
