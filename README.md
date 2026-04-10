# DevMetrics Mock API

A fully working mock REST API for the DevMetrics Next.js assignment. All endpoints return realistic data with 50–200ms simulated latency. CORS is open for all origins.

## Deploy in 2 minutes (Railway — free)

1. Push this folder to a new GitHub repo
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repo — Railway auto-detects Node.js and deploys
4. Copy the generated URL (e.g. `https://devmetrics-mock-api-production.up.railway.app`)
5. Set that URL as `API_URL` in your Next.js `.env.local`

**Optional env var:**
```
REVALIDATE_SECRET=deveval-secret-2025
```

---

## Run locally

```bash
npm install
npm start
# → http://localhost:3001
```

---

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check + endpoint list |
| GET | `/api/deployments` | Paginated list — query: `page`, `limit`, `status` |
| POST | `/api/deployments` | Trigger deploy — body: `{ serviceId, branch, environment }` |
| GET | `/api/services` | All services with health status and owner |
| GET | `/api/metrics` | Aggregate stats + 7-day daily counts |
| GET | `/api/metrics/stream` | **SSE stream** — events every 3s |
| GET | `/api/leaderboard` | Contributors ranked by score |
| GET | `/api/incidents` | Incidents — query: `status=open` |
| PATCH | `/api/incidents/:id/acknowledge` | Acknowledge — body: `{ acknowledged_by }` |
| GET | `/api/docs` | Slug list for `generateStaticParams()` |
| GET | `/api/docs/:slug` | Full doc content |
| POST | `/api/revalidate` | ISR webhook — header: `x-revalidate-secret` |

---

## SSE Stream events

Connect to `/api/metrics/stream`. Events are emitted every 3 seconds.

```
data: {"type":"metric_update","success_rate":97.2,"active_deployments":3,"ts":1712750400000}

data: {"type":"deployment_started","service":"api-gateway","environment":"production","ts":1712750403000}

data: {"type":"deployment_success","service":"api-gateway","duration_ms":72340,"ts":1712750406000}

data: {"type":"build_failed","service":"payments-v2","error":"TypeScript error in gateway.ts:88","ts":1712750409000}

data: {"type":"service_alert","severity":"high","service":"payments-v2","message":"p99 latency 840ms","ts":1712750412000}
```

Event types: `metric_update`, `deployment_started`, `deployment_success`, `build_failed`, `service_alert`

---

## Sample responses

### GET /api/deployments
```json
{
  "data": [
    {
      "id": "dep_001",
      "service": { "id": "svc_api-gateway", "name": "api-gateway", "status": "healthy" },
      "branch": "main",
      "environment": "production",
      "status": "success",
      "duration_ms": 72340,
      "triggered_by": { "id": "usr_riya", "name": "Riya Desai", "avatar": "RD" },
      "commit": { "sha": "a1b2c3d", "message": "fix: rate limiter edge case" },
      "created_at": "2025-04-10T14:02:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 12, "has_more": false }
}
```

### GET /api/metrics
```json
{
  "deployments_today": 48,
  "success_rate": 97.2,
  "avg_build_ms": 82450,
  "active_incidents": 2,
  "daily_counts": [
    { "date": "2025-04-04", "success": 34, "failed": 2 },
    { "date": "2025-04-10", "success": 46, "failed": 2 }
  ]
}
```

### POST /api/revalidate
```bash
curl -X POST https://your-url/api/revalidate \
  -H "x-revalidate-secret: deveval-secret-2025" \
  -H "Content-Type: application/json" \
  -d '{"path": "/leaderboard"}'
```
