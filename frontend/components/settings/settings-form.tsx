"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Panel, Sim } from "@/components/common/ui";
import { useEnvironment } from "@/hooks/use-environment";

type Field = [label: string, value: string | boolean];

const locked = "Require approval for state changes";

const sections: Record<string, { title: string; fields: Field[] }> = {
  model: { title: "AI model", fields: [["Model name", "qwen (local, planned)"], ["Endpoint", "http://localhost:11434"], ["Temperature", "0.1"]] },
  telemetry: { title: "Telemetry", fields: [["OpenTelemetry endpoint", "http://localhost:4317"], ["Retention (days)", "7"], ["Redact secrets at ingestion", true]] },
  services: { title: "Services", fields: [["Latency SLO (ms)", "500"], ["Error-rate SLO (%)", "1"]] },
  limits: { title: "Investigation limits", fields: [["Max agent steps", "12"], ["Time limit (seconds)", "120"], ["Token budget", "20000"]] },
  notifications: { title: "Notifications", fields: [["Notify on critical", true], ["Notify on resolved", false]] },
  security: { title: "Security and access", fields: [[locked, true], ["Approver role", "sre-oncall"]] },
};

export function SettingsForm() {
  const { record } = useEnvironment();
  const [values, setValues] = useState<Record<string, string | boolean>>(() => Object.fromEntries(Object.values(sections).flatMap((s) => s.fields)));
  const [saved, setSaved] = useState("");
  const set = (key: string, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved("");
  };

  return (
    <>
      <PageHeader title="Settings" description="Interface only. Nothing is sent anywhere, and leaving this page restores the defaults."><Sim /></PageHeader>
      <Tabs defaultValue="model">
        <div className="overflow-x-auto pb-1">
          <TabsList>{Object.entries(sections).map(([k, s]) => <TabsTrigger key={k} value={k}>{s.title}</TabsTrigger>)}</TabsList>
        </div>
        {Object.entries(sections).map(([key, section]) => (
          <TabsContent key={key} value={key}>
            <Panel title={section.title} className="max-w-2xl">
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); record("Saved settings (simulated)", key); setSaved(key); }}>
                {section.fields.map(([label, initial]) =>
                  typeof initial === "boolean" ? (
                    <label key={label} className="flex items-center justify-between gap-3 text-sm">
                      <span>{label}{label === locked && <span className="block text-xs text-muted-foreground">Always on by design.</span>}</span>
                      <Switch checked={values[label] as boolean} disabled={label === locked} onCheckedChange={(v) => set(label, v)} />
                    </label>
                  ) : (
                    <label key={label} className="block space-y-1 text-sm">
                      <span>{label}</span>
                      <Input value={values[label] as string} onChange={(e) => set(label, e.target.value)} required />
                    </label>
                  ),
                )}
                <div className="flex items-center gap-3">
                  <Button type="submit">Save</Button>
                  <span role="status" className="text-xs text-success">{saved === key && "Saved (simulated)."}</span>
                </div>
              </form>
            </Panel>
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
