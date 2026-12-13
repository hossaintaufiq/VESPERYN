"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Panel, Sim } from "@/components/common/ui";
import { LOCKED, sections, type SettingValue } from "@/data/mock/settings";
import { useEnvironment } from "@/hooks/use-environment";

export function SettingsForm() {
  const { settings, saveSettings } = useEnvironment();
  const [values, setValues] = useState(settings);
  const [saved, setSaved] = useState("");
  const set = (key: string, value: SettingValue) => {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved("");
  };

  return (
    <>
      <PageHeader title="Settings" description="Kept for this session only. Service SLOs are applied on the topology page."><Sim /></PageHeader>
      <Tabs defaultValue="model">
        <div className="overflow-x-auto pb-1">
          <TabsList>{Object.entries(sections).map(([k, s]) => <TabsTrigger key={k} value={k}>{s.title}</TabsTrigger>)}</TabsList>
        </div>
        {Object.entries(sections).map(([key, section]) => (
          <TabsContent key={key} value={key}>
            <Panel title={section.title} className="max-w-2xl">
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveSettings(values, key); setSaved(key); }}>
                {section.fields.map(([label, initial]) =>
                  typeof initial === "boolean" ? (
                    <label key={label} className="flex items-center justify-between gap-3 text-sm">
                      <span>{label}{label === LOCKED && <span className="block text-xs text-muted-foreground">Always on by design.</span>}</span>
                      <Switch checked={values[label] as boolean} disabled={label === LOCKED} onCheckedChange={(v) => set(label, v)} />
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
