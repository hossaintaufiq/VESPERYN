# Roadmap

One branch and one pull request per milestone. `main` stays runnable.

| # | Branch | Delivers | Done when |
|---|---|---|---|
| 0 | `docs/project-plan` | These documents | Reviewed and merged |
| 1 | `feat/demo-services` | 3 demo services, telemetry, 1 injectable fault | The fault shows up in stored telemetry |
| 2 | `feat/detection` | Ingestion and anomaly detection | The fault raises an incident |
| 3 | `feat/correlation` | Dependency graph and event linking | The first failing service is identified |
| 4 | `feat/agent` | Tools, investigation loop, report | One fault is diagnosed end to end |
| 5 | `feat/benchmark` | Scenario runner, baseline, metrics | 50 scenarios give a results report |
| 6 | `feat/knowledge` | Past incidents and runbooks | Effect on accuracy is measured |
| 7 | `feat/remediation` | Approval flow and demo actions | No action runs without approval |
| 8 | `feat/dashboard` | Next.js incident view | An incident can be reviewed and approved |

The benchmark comes before knowledge, remediation and the dashboard so that
later work is measured against it.

## Open decisions
- How much time per week, and is there a deadline?
- Is the lite profile acceptable as the first target?
- Local model only, or an optional hosted model for comparison?
- Is the dashboard needed before the benchmark, for demos?
