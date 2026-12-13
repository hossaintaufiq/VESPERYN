# Vesperyn frontend

Next.js interface for Vesperyn. **Everything shown is simulated**: there is no backend,
and metrics, incidents, AI reports and benchmark numbers are mock data.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
npm run e2e        # browser test, after build; uses installed Edge (BROWSER=chrome for Chrome)
```

| Folder | Holds |
|---|---|
| `app/` | Routes |
| `components/` | Feature components, `common/` and shadcn `ui/` |
| `data/mock/` | All mock data, to be replaced by API responses |
| `hooks/` | Simulation state and investigation playback |
| `types/` | Domain types |
| `e2e/` | Browser test |

Optional art: `public/brand/owl.jpg` (not committed) appears on the overview banner.

Known limits: state resets on reload, the environment selector is a label only,
reports come from one template per fault type, and of the settings only the service
SLOs change what you see.
