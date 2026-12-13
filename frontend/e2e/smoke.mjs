// Browser smoke test. Run `npm run build` first, then `npm run e2e`.
// Uses the installed Edge or Chrome (set BROWSER=chrome), so nothing is downloaded.
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const PORT = 3111;
const base = `http://localhost:${PORT}`;
const shots = process.env.SCREENSHOTS;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore" });
let browser;
let failed = 0;

const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed++;
};

try {
  for (let i = 0; ; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    if (i > 60) throw new Error("server did not start");
    await new Promise((r) => setTimeout(r, 500));
  }

  browser = await chromium.launch({ channel: process.env.BROWSER ?? "msedge" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()} ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message.slice(0, 200)}`));
  // Screenshots are published, so leave out the optional local art.
  if (shots) await page.route("**/brand/**", (route) => route.abort());

  const go = (path) => page.goto(base + path, { waitUntil: "networkidle" });
  // Client-side navigation keeps the in-memory simulation state.
  const nav = async (name) => {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).click();
    await page.waitForTimeout(600);
  };
  const seen = async (text) => page.getByText(text).first().waitFor({ timeout: 8000 }).then(() => true, () => false);
  const shot = async (name) => {
    if (!shots) return;
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${shots}/${name}.png` });
  };
  const step = async (name, fn) => {
    try {
      await fn();
    } catch (e) {
      check(`${name}: ${e.message.split("\n")[0]}`, false);
    }
  };

  const paths = ["/", "/incidents", "/incidents/INC-1042", "/investigations", "/topology", "/telemetry", "/scenarios", "/intelligence", "/evaluations", "/audit", "/settings"];

  await step("pages", async () => {
    for (const path of paths) await go(path);
    check("all pages load", true);
    await go("/");
    await shot("overview");
    await go("/investigations");
    check("finished investigation shows hypotheses", await seen("1. Database connection pool exhaustion"));
    await shot("investigation");
    await go("/topology");
    await page.locator(".react-flow__node").first().waitFor();
    check("topology renders 8 services", (await page.locator(".react-flow__node").count()) === 8);
    await shot("topology");
  });

  await step("telemetry", async () => {
    await go("/telemetry");
    const lines = async () => Number.parseInt(await page.getByTestId("line-count").innerText(), 10);
    const pick = async (label, option) => {
      await page.getByRole("combobox", { name: label }).click();
      await page.getByRole("option", { name: option }).click();
    };
    const quarter = await lines();
    await pick("Time range", "Last hour");
    check("time range changes logs", (await lines()) > quarter);
    await page.getByRole("tab", { name: "Traces" }).click();
    await page.getByLabel("Search traces").fill("zzz");
    check("trace search", await seen("No traces match"));
  });

  await step("incident history", async () => {
    await go("/incidents/INC-1031");
    check("old incident logs match its time", await seen(/^15:5\d:\d\d$/));
    await go("/investigations?incident=INC-1039");
    check("resolved incident opens completed", await seen("Investigation complete"));
    check("resolved incident cannot be approved", (await page.getByRole("button", { name: "Review" }).count()) === 0);
    await go("/investigations?incident=INC-1040");
    await page.getByRole("button", { name: "Start investigation" }).click();
    check("queued incident can be started", await seen("Stage:"));
  });

  await step("full loop", async () => {
    await go("/scenarios");
    await page.getByRole("button", { name: /^Memory pressure/ }).click();
    await page.getByRole("button", { name: "Run scenario" }).click();
    await page.getByRole("button", { name: "Run simulation" }).click();
    await page.getByRole("link", { name: "Investigate INC-1043" }).click();
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: "Review" }).click();
    await page.getByRole("button", { name: "Approve (simulated)" }).click();
    check("approval recorded", await seen("Approved (simulated)"));
    await nav("Incidents");
    const row = page.getByRole("row", { name: /INC-1043/ });
    check("approved incident is resolved", (await row.innerText()).toLowerCase().includes("resolved"));
    await nav("Service Topology");
    check("service recovered", (await page.locator('.react-flow__node[data-id="inventory-service"]').innerText()).toLowerCase().includes("healthy"));
    await nav("Audit Logs");
    check("audit trail", (await seen("Incident raised")) && (await seen("Approved remediation (simulated)")));
  });

  await step("settings", async () => {
    await go("/settings");
    await page.getByRole("tab", { name: "Services" }).click();
    await page.getByLabel("Latency SLO (ms)").fill("9000");
    await page.getByRole("button", { name: "Save" }).click();
    await nav("Service Topology");
    check("SLO setting applies", await seen("Latency SLO met (limit 9000ms)"));
  });

  await step("responsive", async () => {
    for (const width of [375, 768]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of paths) {
        await go(path);
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (extra > 1) check(`${width}px ${path} overflows by ${extra}px`, false);
      }
    }
    await go("/");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("link", { name: "Incidents" }).click();
    await page.waitForURL("**/incidents");
    check("mobile navigation", true);
  });

  // Aborted art requests are expected while taking screenshots.
  const real = errors.filter((e) => !(shots && e.includes("ERR_FAILED")));
  check(`no console errors (${real.length})`, real.length === 0);
  if (real.length) console.log(real.slice(0, 10).join("\n"));
} finally {
  await browser?.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
