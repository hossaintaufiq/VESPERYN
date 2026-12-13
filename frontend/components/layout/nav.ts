import { Activity, Bot, FlaskConical, Gauge, LayoutDashboard, ScrollText, Search, Settings, Siren, Waypoints } from "lucide-react";

export const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: Siren },
  { href: "/investigations", label: "Investigations", icon: Search },
  { href: "/topology", label: "Service Topology", icon: Waypoints },
  { href: "/telemetry", label: "Telemetry Explorer", icon: Activity },
  { href: "/scenarios", label: "Scenario Lab", icon: FlaskConical },
  { href: "/intelligence", label: "AI Intelligence", icon: Bot },
  { href: "/evaluations", label: "Evaluations", icon: Gauge },
  { href: "/audit", label: "Audit Logs", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];
