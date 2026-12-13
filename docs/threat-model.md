# Threat model

| Risk | Control |
|---|---|
| Instructions hidden in log text steer the agent | Treat telemetry as data; validate tool arguments; agent tools are read-only |
| Agent changes a system without permission | Remediation is a separate module; allow-list plus human approval |
| Secrets or personal data in logs | Redact at ingestion |
| Confident but wrong diagnosis | Evidence required per claim; alternatives and confidence shown |
| Runaway investigation loop | Limits on steps, time and tokens |
