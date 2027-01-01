# VESPERYN: full project plan

VESPERYN investigates production incidents: it correlates logs, metrics and traces,
ranks probable root causes with evidence, and proposes fixes a human must approve.

## Current state
| Part | State |
|---|---|
| Design documents | Done |
| Frontend | Done, on simulated data |
| Browser smoke test and CI | Done, frontend only |
| Backend and demo services | Not built |
| Accuracy | Not measured |

## System structure

```mermaid
flowchart TD
  subgraph Demo[Demo system - planned]
    A[3 microservices]
  end
  subgraph Backend[FastAPI backend - planned]
    B[ingestion] --> S[(Telemetry store)]
    S --> D[detection]
    D --> C[correlation]
    C --> I[agent]
    K[knowledge] --> I
    I --> R[Root-cause report]
    R --> X[remediation]
  end
  A -->|OpenTelemetry| B
  L[Local LLM] <--> I
  X --> H{Human approval}
  H -->|approved| A
  F[Next.js frontend - built] <-.->|planned API| Backend
```

### Repository layout
```text
VESPERYN/
  frontend/        built: Next.js app
  docs/            built: design and plan
  backend/         skeleton only: placeholder files
    app/ingestion, detection, correlation, agent, knowledge, remediation, api
    tests/
  demo-services/   proposed: services that emit telemetry and accept faults
  benchmark/       proposed: scenarios, rules baseline, results
```

### Modules
| Module | Takes in | Produces |
|---|---|---|
| ingestion | OpenTelemetry data | Stored logs, metrics and traces, with secrets redacted |
| detection | Stored telemetry | Incidents |
| correlation | An incident, telemetry, deployments | Linked events and the first failing service |
| agent | Linked events, tool results | Ranked hypotheses with evidence |
| knowledge | An incident | Similar past incidents and runbooks |
| remediation | A recommended action | An allow-listed action, run only after approval |

Detection and correlation are ordinary code. The language model reasons over their
output. Its tools are read-only; see [architecture](architecture.md).

## Milestones
One branch and one pull request each. `main` stays runnable.

| # | Branch | Work | Done when |
|---|---|---|---|
| 0 | `docs/project-plan` | Design documents | Done |
| 1 | `feat/frontend` | Frontend on mock data | Done |
| 2 | `feat/demo-services` | 3 services, telemetry, 1 injectable fault | The fault shows up in stored telemetry |
| 3 | `feat/detection` | Ingestion, baselines, error-rate and SLO checks | The fault raises an incident |
| 4 | `feat/correlation` | Dependency graph, linking by trace, time and deployment | The first failing service is identified |
| 5 | `feat/agent` | Read-only tools, investigation loop, report | One fault is diagnosed end to end |
| 6 | `feat/benchmark` | Scenario runner, rules baseline, metrics | 50 scenarios give a results report |
| 7 | `feat/knowledge` | Past incidents and runbooks | Effect on accuracy is measured |
| 8 | `feat/remediation` | Approval flow and demo actions | No action runs without approval |
| 9 | `feat/live-data` | Frontend reads the backend | No mock data on live pages |

## Next milestone: demo services
Proposed breakdown:
1. Pick three services with a real dependency chain (gateway, API, database).
2. Instrument them with OpenTelemetry for logs, metrics and traces.
3. Store the telemetry locally.
4. Add one fault, database connection exhaustion, that can be switched on and off.
5. Test that the fault is visible in the stored telemetry.

## Setup
The lite profile comes first: SQLite or DuckDB, in-process vector search and a small
quantized Qwen model on Ollama. The full profile (Prometheus, Loki, Tempo, Qdrant,
PostgreSQL, Redis, Docker Compose) comes later.

## Proof it works
The [benchmark](ai-evaluation.md) uses at least 50 scenarios with known root causes.
Targets, not results: top-3 accuracy of 85% or more, evidence coverage of 95% or
more, and approval for 100% of state-changing actions.

Main risks and controls are in the [threat model](threat-model.md).

## Open decisions
- Time available per week, and any deadline
- Whether the lite profile is acceptable as the first target
- Local model only, or an optional hosted model for comparison
