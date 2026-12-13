# Roadmap

One branch and one pull request per milestone. `main` stays runnable.

| # | Branch | Delivers | Done when |
|---|---|---|---|
| 0 | `docs/project-plan` | These documents | Reviewed and merged |
| 1 | `feat/frontend` | Frontend on mock data | Lint, type check and build pass |
| 2 | `feat/demo-services` | 3 demo services, telemetry, 1 injectable fault | The fault shows up in stored telemetry |
| 3 | `feat/detection` | Ingestion and anomaly detection | The fault raises an incident |
| 4 | `feat/correlation` | Dependency graph and event linking | The first failing service is identified |
| 5 | `feat/agent` | Tools, investigation loop, report | One fault is diagnosed end to end |
| 6 | `feat/benchmark` | Scenario runner, baseline, metrics | 50 scenarios give a results report |
| 7 | `feat/knowledge` | Past incidents and runbooks | Effect on accuracy is measured |
| 8 | `feat/remediation` | Approval flow and demo actions | No action runs without approval |
| 9 | `feat/live-data` | Frontend reads the FastAPI backend | No mock data on live pages |

The frontend was built first, on mock data, to fix the product shape. The benchmark
comes before knowledge and remediation so that later work is measured against it.

## Open decisions
- How much time per week, and is there a deadline?
- Is the lite profile acceptable as the first target?
- Local model only, or an optional hosted model for comparison?
