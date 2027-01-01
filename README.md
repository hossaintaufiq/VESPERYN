# VESPERYN

**Observe. Investigate. Understand. Resolve.**

[![frontend](https://github.com/hossaintaufiq/VESPERYN/actions/workflows/frontend.yml/badge.svg)](https://github.com/hossaintaufiq/VESPERYN/actions/workflows/frontend.yml)

An incident intelligence platform for SRE and backend teams. When production breaks,
Vesperyn is designed to correlate logs, metrics and traces, rank probable root causes
with the evidence for and against each, and propose a fix that a human must approve.

> **Project status:** the frontend is complete and runs on simulated data.
> The backend is designed, and so far only its folder and file skeleton exists.
> No accuracy has been measured yet.

![Overview dashboard](docs/screenshots/overview.png)

## Try the whole loop in two minutes

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

1. Open **Scenario Lab** and run *Memory pressure*.
2. Watch the fault get injected, detected and raised as an incident.
3. Open the investigation: tool calls, evidence, ranked hypotheses.
4. Approve the recommended fix.
5. See the incident resolve, the service recover and the approval land in the audit log.

Everything happens in the browser. No infrastructure is touched.

## What is built

| Area | What you can do |
|---|---|
| Overview | Active incidents, service health, trends, live telemetry feed |
| Incidents | Filter and search, timeline, impact, logs, metrics, traces, deployments |
| Investigation Center | Agent activity, evidence, hypotheses with confidence, unknowns, approval |
| Service Topology | Interactive dependency graph with health, resource use and SLO status |
| Telemetry Explorer | Structured logs, metric charts, trace waterfalls, search and time ranges |
| Scenario Lab | Ten fault types, from connection pool exhaustion to deployment regression |
| Evaluations, Audit, Settings | Benchmark layout, full action trail, configuration |

| ![Investigation Center](docs/screenshots/investigation.png) | ![Service topology](docs/screenshots/topology.png) |
|---|---|

## Engineering decisions

- **Evidence before conclusions.** Every hypothesis lists supporting and contradicting
  evidence. Correlation is never presented as proven causation.
- **Humans approve changes.** Agent tools are read-only; state changes need approval.
- **Deterministic first.** Anomaly detection and correlation are planned as ordinary
  code, so the language model reasons over facts instead of guessing them.
- **Telemetry is untrusted input.** Log text is data, never instructions.
- **Measured against a baseline.** The agent has to beat a rules-only approach.

**Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Recharts, React Flow,
Framer Motion. Checked by type checking, linting, a production build and a browser
test that runs the loop above.

## Backend plan (next phase)

```mermaid
flowchart TD
  A[Demo microservices] -->|OpenTelemetry| B[Ingestion]
  B --> S[(Telemetry store)]
  S --> D[Anomaly detection]
  D --> C[Correlation engine]
  C --> I[Investigation agent]
  K[(Incidents and runbooks)] --> I
  L[Local LLM] <--> I
  I --> R[Root-cause report]
  R --> H{Human approval}
  H -->|approved| X[Remediation]
```

One Python (FastAPI) application with clear modules. It starts with a lite profile
(SQLite or DuckDB and a small local Qwen model on Ollama) that runs on a laptop.
Prometheus, Loki, Tempo, Qdrant and PostgreSQL form a later full profile.

| Milestone | Delivers | Status |
|---|---|---|
| Plan and frontend | Design docs, full UI on mock data | Done |
| Demo services | Three services emitting telemetry, with an injectable fault | Next |
| Detection | Statistical baselines, error-rate and SLO checks | Planned |
| Correlation | Dependency graph, linking by trace, time and deployment | Planned |
| Investigation agent | Read-only tools, iterative hypothesis testing, report | Planned |
| Benchmark | 50 reproducible scenarios, rules baseline, published results | Planned |
| Knowledge and remediation | Past incidents, runbooks, approval-gated actions | Planned |
| Live data | The frontend reads the FastAPI backend | Planned |

## Backend skeleton

The files in `backend/` only print a hello message. They mark where each part will go.

| Folder in `backend/app/` | Will hold |
|---|---|
| `ingestion/` | Receiving, redacting and storing telemetry |
| `detection/` | Baselines, checks and incident creation |
| `correlation/` | Dependency graph and event linking |
| `agent/` | Investigation loop, tools, model access and report |
| `knowledge/` | Past incidents and runbooks |
| `remediation/` | Actions and human approval |
| `api/` | Endpoints for the frontend |

Run any file with Python from inside `backend/`:

```bash
cd backend
python -m app.main
```

## Evaluation targets

These are goals the benchmark will test. **They are not results.**

| Metric | Target |
|---|---|
| Top-3 root-cause accuracy | 85% or more |
| Evidence coverage | 95% or more |
| State-changing actions requiring approval | 100% |

Results, including failures, will be published here once the benchmark runs.

## Documentation

- [Full project plan](docs/project-plan.md)
- [Architecture](docs/architecture.md)
- [Roadmap](docs/roadmap.md)
- [Evaluation method](docs/ai-evaluation.md)
- [Threat model](docs/threat-model.md)
- [Frontend guide](frontend/README.md)
