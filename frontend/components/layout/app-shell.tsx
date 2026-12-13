"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search, User } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Empty, Pick, Sim, Status } from "@/components/common/ui";
import { services } from "@/data/mock/services";
import { useEnvironment } from "@/hooks/use-environment";
import { useServices } from "@/hooks/use-services";
import { Logo } from "./logo";
import { nav } from "./nav";

function NavLinks({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5 p-2">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} onClick={onNavigate} title={collapsed ? label : undefined} aria-label={label} aria-current={active ? "page" : undefined}
            className={cn("flex h-10 items-center gap-3 rounded-md border-l-2 border-transparent px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2",
              active && "border-primary bg-muted text-foreground", collapsed && "justify-center px-0")}>
            <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-primary")} />
            {!collapsed && label}
          </Link>
        );
      })}
    </nav>
  );
}

const pages = [
  ...nav.map((n) => ({ href: n.href, label: n.label, kind: "Page" })),
  ...services.map((s) => ({ href: `/telemetry?service=${s.id}`, label: s.name, kind: "Service" })),
];

function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { incidents } = useEnvironment();
  const index = [...pages, ...incidents.map((i) => ({ href: `/incidents/${i.id}`, label: `${i.id} ${i.title}`, kind: "Incident" }))];
  const results = index.filter((r) => r.label.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} aria-label="Search" className="text-muted-foreground md:w-56 md:justify-start">
        <Search aria-hidden /> <span className="hidden md:inline">Search</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Search</DialogTitle>
          <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Incident, service or page" aria-label="Search query" />
          <ul className="max-h-72 overflow-y-auto">
            {results.map((r) => (
              <li key={r.href}>
                <Link href={r.href} onClick={() => setOpen(false)} className="flex justify-between gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted">
                  <span className="truncate">{r.label}</span>
                  <span className="text-xs text-muted-foreground">{r.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
          {!results.length && <Empty title="No matches" hint="Try an incident ID or a service name." />}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [env, setEnv] = useState("LOCAL");
  const { incidents } = useEnvironment();
  const open = incidents.filter((i) => i.status !== "resolved");
  const { services: current } = useServices();
  const unhealthy = current.filter((s) => s.health !== "healthy").length;

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-2">Skip to content</a>
      <div className="flex min-h-dvh">
        <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card/40 transition-[width] lg:flex", collapsed ? "w-14" : "w-56")}>
          <Link href="/" aria-label="Vesperyn overview" className={cn("flex h-14 items-center gap-2 border-b px-4 font-semibold tracking-widest", collapsed && "justify-center px-0")}>
            <Logo />
            {!collapsed && "VESPERYN"}
          </Link>
          <div className="flex-1 overflow-y-auto"><NavLinks collapsed={collapsed} /></div>
          <Button variant="ghost" className="m-2" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <PanelLeftOpen aria-hidden /> : <><PanelLeftClose aria-hidden /> Collapse</>}
          </Button>
        </aside>

        <Sheet open={mobile} onOpenChange={setMobile}>
          <SheetContent side="left" className="gap-0 overflow-y-auto">
            <SheetTitle className="flex items-center gap-2 p-4"><Logo /> VESPERYN</SheetTitle>
            <NavLinks onNavigate={() => setMobile(false)} />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b bg-background/90 px-2 backdrop-blur sm:gap-2 sm:px-5">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobile(true)} aria-label="Open navigation"><Menu aria-hidden /></Button>
            <Pick label="Environment" value={env} onChange={setEnv} options={["LOCAL", "STAGING", "PRODUCTION"].map((v) => ({ value: v, label: v }))} />
            <Sim>Simulated</Sim>
            <Link href="/topology" className="ml-2 hidden items-center xl:flex">
              <Status value={unhealthy ? "degraded" : "healthy"} />
              <span className="ml-2 text-xs text-muted-foreground">{unhealthy} of {services.length} services need attention</span>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <SearchDialog />
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Notifications, ${open.length} open incidents`} />}>
                  <span className="relative"><Bell aria-hidden className="size-4" />{open.length > 0 && <span aria-hidden className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-destructive" />}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{open.length ? "Open incidents" : "No open incidents"}</DropdownMenuLabel>
                    {open.map((i) => (
                      <DropdownMenuItem key={i.id} onClick={() => router.push(`/incidents/${i.id}`)} className="flex-col items-start">
                        <span>{i.title}</span>
                        <Status value={i.severity} />
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="User menu" />}><User aria-hidden /></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>demo.operator</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => router.push("/settings")}>Settings</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/audit")}>Audit logs</DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          {env !== "LOCAL" && <p className="border-b border-warning/30 bg-warning/5 px-5 py-1.5 text-xs text-warning">{env} is a label only. No real {env.toLowerCase()} system is connected.</p>}
          <main id="main" className="grid-bg flex-1 p-3 sm:p-5">
            <motion.div key={path} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mx-auto flex max-w-[1500px] flex-col gap-4">
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
