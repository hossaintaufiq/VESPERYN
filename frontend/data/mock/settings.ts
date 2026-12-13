export type SettingValue = string | boolean;

export const LOCKED = "Require approval for state changes";
export const LATENCY_SLO = "Latency SLO (ms)";
export const ERROR_SLO = "Error-rate SLO (%)";

export const sections: Record<string, { title: string; fields: [label: string, value: SettingValue][] }> = {
  model: { title: "AI model", fields: [["Model name", "qwen (local, planned)"], ["Endpoint", "http://localhost:11434"], ["Temperature", "0.1"]] },
  telemetry: { title: "Telemetry", fields: [["OpenTelemetry endpoint", "http://localhost:4317"], ["Retention (days)", "7"], ["Redact secrets at ingestion", true]] },
  services: { title: "Services", fields: [[LATENCY_SLO, "500"], [ERROR_SLO, "1"]] },
  limits: { title: "Investigation limits", fields: [["Max agent steps", "12"], ["Time limit (seconds)", "120"], ["Token budget", "20000"]] },
  notifications: { title: "Notifications", fields: [["Notify on critical", true], ["Notify on resolved", false]] },
  security: { title: "Security and access", fields: [[LOCKED, true], ["Approver role", "sre-oncall"]] },
};

export const defaultSettings: Record<string, SettingValue> = Object.fromEntries(Object.values(sections).flatMap((s) => s.fields));
