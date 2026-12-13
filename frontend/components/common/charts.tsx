"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ClientOnly } from "./ui";

export interface SeriesSpec {
  key: string;
  label: string;
  color: string;
}

export function Chart({ data, x, series, type = "area", unit = "", height = 200, label }: { data: object[]; x: string; series: SeriesSpec[]; type?: "area" | "bar"; unit?: string; height?: number; label: string }) {
  const Root = type === "area" ? AreaChart : BarChart;
  const axis = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false };
  return (
    <div role="img" aria-label={label} className="min-w-0">
      <ClientOnly height={height}>
        <ResponsiveContainer width="100%" height="100%">
          <Root data={data} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey={x} {...axis} minTickGap={24} />
            <YAxis {...axis} unit={unit} width={56} />
            <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
            {series.map((s) =>
              type === "area" ? (
                <Area key={s.key} dataKey={s.key} name={s.label} stroke={s.color} fill={s.color} fillOpacity={0.08} strokeWidth={1.5} isAnimationActive={false} />
              ) : (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[3, 3, 0, 0]} maxBarSize={28} />
              ),
            )}
          </Root>
        </ResponsiveContainer>
      </ClientOnly>
    </div>
  );
}
