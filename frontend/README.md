# Vesperyn frontend

Next.js interface for Vesperyn. **Everything shown is simulated**: there is no backend,
and metrics, incidents, AI reports and benchmark numbers are mock data.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

| Folder | Holds |
|---|---|
| `app/` | Routes |
| `components/` | Feature components, `common/` and shadcn `ui/` |
| `data/mock/` | All mock data, to be replaced by API responses |
| `hooks/` | Simulation state and investigation playback |
| `types/` | Domain types |

Optional art: `public/brand/owl.jpg` (not committed) appears on the overview banner.

Known limits: state resets on reload, the environment selector is a label only,
scenarios change service health and charts but not logs or incidents, and only two
sample traces exist.
