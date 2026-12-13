"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { faults } from "@/data/mock/faults";
import { incidents as seedIncidents } from "@/data/mock/incidents";
import { auditEvents, scenarioHistory } from "@/data/mock/platform";
import { defaultSettings, type SettingValue } from "@/data/mock/settings";
import { NOW } from "@/lib/format";
import type { AuditEvent, FaultKind, Incident, InvestigationStatus, ScenarioRun } from "@/types";

type Decision = "approved" | "rejected";

/** Stages a scenario passes through before its incident exists. */
export const scenarioStages = ["Injecting fault", "Detecting anomaly", "Raising incident"];

interface Environment {
  incidents: Incident[];
  pending: { kind: FaultKind; stage: number } | null;
  runs: ScenarioRun[];
  audit: AuditEvent[];
  decisions: Record<string, Decision>;
  settings: Record<string, SettingValue>;
  runScenario: (kind: FaultKind) => void;
  reset: () => void;
  decide: (key: string, decision: Decision, incidentId: string) => void;
  setInvestigation: (id: string, status: InvestigationStatus) => void;
  saveSettings: (values: Record<string, SettingValue>, section: string) => void;
  record: (category: AuditEvent["category"], action: string, resource: string) => void;
}

const Context = createContext<Environment | null>(null);
const severity = { low: "medium", medium: "high", high: "critical" } as const;
const resolve = (i: Incident): Incident => ({ ...i, status: "resolved", investigation: "complete", resolvedMinutes: i.resolvedMinutes ?? Math.max(1, Math.round((NOW.getTime() - Date.parse(i.detectedAt)) / 60_000)) });

/** In-memory state for the simulation. A reload restores the seed data. */
export function EnvironmentProvider({ children }: { children: React.ReactNode }) {
  const [incidents, setIncidents] = useState(seedIncidents);
  const [pending, setPending] = useState<Environment["pending"]>(null);
  const [runs, setRuns] = useState(scenarioHistory);
  const [audit, setAudit] = useState(auditEvents);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [settings, setSettings] = useState(defaultSettings);

  const add = useCallback((category: AuditEvent["category"], action: string, resource: string, status: AuditEvent["status"] = "success", actor = "demo.operator") => {
    setAudit((all) => [{ id: `AUD-${513 + all.length - auditEvents.length}`, time: NOW.toISOString(), category, actor, action, resource, status }, ...all]);
  }, []);

  const setInvestigation = useCallback((id: string, status: InvestigationStatus) => {
    setIncidents((all) => all.map((i) => (i.id === id && i.status !== "resolved" ? { ...i, investigation: status } : i)));
  }, []);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      if (pending.stage < scenarioStages.length - 1) {
        setPending({ ...pending, stage: pending.stage + 1 });
        return;
      }
      const fault = faults[pending.kind];
      const id = `INC-${1043 + incidents.length - seedIncidents.length}`;
      setIncidents((all) => [
        { id, title: fault.name, severity: severity[fault.risk], serviceId: fault.serviceId, kind: fault.kind, detectedAt: NOW.toISOString(), status: "open", investigation: "running", fromScenario: true },
        ...all,
      ]);
      add("investigation", "Incident raised", id, "success", "vesperyn-agent");
      setPending(null);
    }, 1100);
    return () => clearTimeout(timer);
  }, [pending, incidents.length, add]);

  const value = useMemo<Environment>(() => {
    const closeScenario = () => {
      setIncidents((all) => all.map((i) => (i.fromScenario && i.status !== "resolved" ? resolve(i) : i)));
      setRuns((all) => all.map((r) => (r.outcome === "active" ? { ...r, outcome: "reset" } : r)));
    };
    return {
      incidents,
      pending,
      runs,
      audit,
      decisions,
      settings,
      runScenario(kind) {
        closeScenario();
        setRuns((all) => [{ id: `RUN-${19 + all.length - scenarioHistory.length}`, kind, startedAt: NOW.toISOString(), outcome: "active" }, ...all]);
        setPending({ kind, stage: 0 });
        add("user", "Ran scenario (simulated)", kind);
      },
      reset() {
        setPending(null);
        closeScenario();
        add("user", "Reset environment (simulated)", "local");
      },
      decide(key, decision, incidentId) {
        setDecisions((d) => ({ ...d, [key]: decision }));
        add("approval", `${decision === "approved" ? "Approved" : "Rejected"} remediation (simulated)`, incidentId, decision === "approved" ? "success" : "rejected");
        if (decision === "approved") {
          setIncidents((all) => all.map((i) => (i.id === incidentId ? resolve(i) : i)));
          if (incidents.find((i) => i.id === incidentId)?.fromScenario) {
            setRuns((all) => all.map((r) => (r.outcome === "active" ? { ...r, outcome: "completed" } : r)));
          }
        }
      },
      setInvestigation,
      saveSettings(values, section) {
        setSettings(values);
        add("user", "Saved settings (simulated)", section);
      },
      record: (category, action, resource) => add(category, action, resource),
    };
  }, [incidents, pending, runs, audit, decisions, settings, add, setInvestigation]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useEnvironment() {
  const value = useContext(Context);
  if (!value) throw new Error("useEnvironment must be used inside EnvironmentProvider");
  return value;
}
