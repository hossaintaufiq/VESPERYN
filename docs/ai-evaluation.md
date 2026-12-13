# Evaluation

The benchmark is what shows the investigation works.

## Scenarios
At least 50, reproducible, each with a known root cause. They come from fault
types run with different services, intensities and background noise:

database connection exhaustion, memory leak, slow external API, service crash,
network latency, deployment regression, cascading failure, and no-fault (noise only).

## Rules
- The agent never sees the injected fault label.
- A held-out set is not used while tuning prompts or thresholds.
- A rules-only baseline runs on the same scenarios, to show what the LLM adds.
- Failures and limitations are reported with the results.

## Metrics
| Metric | Target (not a result) |
|---|---|
| Top-3 root-cause accuracy | 85% or more |
| Evidence coverage | 95% or more |
| State-changing actions that needed approval | 100% |

Also recorded: Top-1 accuracy, false-positive rate, time to diagnosis,
tool-call success rate, token use.
