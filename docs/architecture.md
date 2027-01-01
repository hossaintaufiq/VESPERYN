# Architecture

VESPERYN investigates production incidents: it correlates logs, metrics and traces,
ranks probable root causes with evidence, and proposes fixes a human must approve.

Status: the backend described here is proposed and not built. The frontend exists and runs on mock data.

## Flow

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

## Shape
One Python (FastAPI) application with separate modules, not many services.
Modules can be split out later if there is a reason to.

| Module | Job |
|---|---|
| ingestion | Receive and store telemetry |
| detection | Statistical baselines, error-rate, latency and SLO checks; Isolation Forest later |
| correlation | Link events by time, trace ID, service, deployment and dependency |
| agent | Test hypotheses iteratively through tools |
| knowledge | Retrieve past incidents and runbooks |
| remediation | Stage allow-listed actions and wait for approval |

Detection and correlation are deterministic code. The LLM reasons over their
output; it does not detect anomalies.

## Agent tools
`get_service_health`, `query_logs`, `query_metrics`, `get_trace_details`,
`get_dependency_graph`, `get_recent_deployments`, `search_historical_incidents`,
`get_runbook`

## Two profiles
| | Lite (default) | Full (later, needs a bigger machine) |
|---|---|---|
| Telemetry store | SQLite or DuckDB | Prometheus, Loki, Tempo, Grafana |
| Vector search | In-process | Qdrant |
| App data and queues | SQLite, in-process | PostgreSQL, Redis |
| Runtime | Native processes | Docker Compose |

Storage and the LLM sit behind interfaces so either profile can be swapped in.
The model is a small quantized Qwen on Ollama, chosen by benchmark.

## Report contract
Each report lists ranked hypotheses, the evidence for and against each, a
confidence level, and a recommended action. Correlation is never presented as
proven causation.
