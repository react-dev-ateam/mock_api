const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ─── Simulated latency ────────────────────────────────────────
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const latency = () => delay(50 + Math.random() * 150);

// ─── Seed data ────────────────────────────────────────────────

const WORKSPACES = [
  { id: "ws_acme", name: "acme-corp" },
  { id: "ws_beta", name: "beta-inc" },
];

const USERS = [
  { id: "usr_riya",   name: "Riya Desai",    avatar: "RD", role: "Lead Engineer" },
  { id: "usr_marcus", name: "Marcus Webb",   avatar: "MW", role: "Senior Engineer" },
  { id: "usr_sofia",  name: "Sofia Reyes",   avatar: "SR", role: "Engineer" },
  { id: "usr_kai",    name: "Kai Nakamura",  avatar: "KN", role: "Engineer" },
  { id: "usr_priya",  name: "Priya Nair",    avatar: "PN", role: "Senior Engineer" },
  { id: "usr_chen",   name: "Chen Li",       avatar: "CL", role: "Engineer" },
];

const SERVICES = [
  { id: "svc_api-gateway",     name: "api-gateway",      status: "healthy",  uptime: 99.98, owner: "usr_riya",   environment: "production", last_deploy_at: "2025-04-10T14:02:00Z", avg_build_ms: 72000  },
  { id: "svc_auth",            name: "auth-service",     status: "healthy",  uptime: 99.95, owner: "usr_marcus", environment: "production", last_deploy_at: "2025-04-10T13:46:00Z", avg_build_ms: 54000  },
  { id: "svc_payments",        name: "payments-v2",      status: "degraded", uptime: 98.12, owner: "usr_sofia",  environment: "production", last_deploy_at: "2025-04-10T13:04:00Z", avg_build_ms: 185000 },
  { id: "svc_user",            name: "user-service",     status: "healthy",  uptime: 99.91, owner: "usr_kai",    environment: "production", last_deploy_at: "2025-04-10T11:03:00Z", avg_build_ms: 61000  },
  { id: "svc_search",          name: "search-service",   status: "warning",  uptime: 99.20, owner: "usr_priya",  environment: "production", last_deploy_at: "2025-04-10T09:07:00Z", avg_build_ms: 92000  },
  { id: "svc_notifications",   name: "notification-svc", status: "healthy",  uptime: 99.87, owner: "usr_chen",   environment: "production", last_deploy_at: "2025-04-10T08:55:00Z", avg_build_ms: 48000  },
  { id: "svc_analytics",       name: "analytics-svc",    status: "healthy",  uptime: 99.76, owner: "usr_riya",   environment: "production", last_deploy_at: "2025-04-09T22:30:00Z", avg_build_ms: 110000 },
  { id: "svc_billing",         name: "billing-service",  status: "healthy",  uptime: 99.93, owner: "usr_marcus", environment: "production", last_deploy_at: "2025-04-09T18:14:00Z", avg_build_ms: 78000  },
];

const DEPLOYMENTS = [
  { id: "dep_001", service_id: "svc_api-gateway",   branch: "main",              environment: "production", status: "success",  duration_ms: 72340,  triggered_by: "usr_riya",   commit: { sha: "a1b2c3d", message: "fix: rate limiter edge case" },         created_at: "2025-04-10T14:02:00Z" },
  { id: "dep_002", service_id: "svc_auth",           branch: "main",              environment: "production", status: "success",  duration_ms: 54100,  triggered_by: "usr_marcus", commit: { sha: "b2c3d4e", message: "feat: refresh token rotation" },         created_at: "2025-04-10T13:46:00Z" },
  { id: "dep_003", service_id: "svc_payments",       branch: "hotfix/timeout",    environment: "production", status: "failed",   duration_ms: 185200, triggered_by: "usr_sofia",  commit: { sha: "c3d4e5f", message: "fix: payment gateway timeout" },         created_at: "2025-04-10T13:04:00Z" },
  { id: "dep_004", service_id: "svc_search",         branch: "feat/vector-search",environment: "staging",    status: "running",  duration_ms: null,   triggered_by: "usr_priya",  commit: { sha: "d4e5f6a", message: "feat: add pgvector similarity search" }, created_at: "2025-04-10T14:06:00Z" },
  { id: "dep_005", service_id: "svc_user",           branch: "main",              environment: "production", status: "success",  duration_ms: 61400,  triggered_by: "usr_kai",    commit: { sha: "e5f6a7b", message: "refactor: user profile caching" },       created_at: "2025-04-10T11:03:00Z" },
  { id: "dep_006", service_id: "svc_notifications",  branch: "main",              environment: "production", status: "success",  duration_ms: 47800,  triggered_by: "usr_chen",   commit: { sha: "f6a7b8c", message: "fix: push notification retry logic" },   created_at: "2025-04-10T08:55:00Z" },
  { id: "dep_007", service_id: "svc_analytics",      branch: "main",              environment: "production", status: "success",  duration_ms: 109600, triggered_by: "usr_riya",   commit: { sha: "a7b8c9d", message: "perf: materialise daily rollup views" }, created_at: "2025-04-09T22:30:00Z" },
  { id: "dep_008", service_id: "svc_billing",        branch: "fix/invoice-date",  environment: "production", status: "success",  duration_ms: 78200,  triggered_by: "usr_marcus", commit: { sha: "b8c9d0e", message: "fix: invoice date timezone offset" },   created_at: "2025-04-09T18:14:00Z" },
  { id: "dep_009", service_id: "svc_api-gateway",   branch: "main",              environment: "production", status: "success",  duration_ms: 68900,  triggered_by: "usr_riya",   commit: { sha: "c9d0e1f", message: "chore: bump node to 22" },               created_at: "2025-04-09T12:00:00Z" },
  { id: "dep_010", service_id: "svc_auth",           branch: "main",              environment: "production", status: "success",  duration_ms: 51200,  triggered_by: "usr_marcus", commit: { sha: "d0e1f2a", message: "test: add jwt expiry unit tests" },     created_at: "2025-04-09T10:30:00Z" },
  { id: "dep_011", service_id: "svc_payments",       branch: "main",              environment: "staging",    status: "success",  duration_ms: 92100,  triggered_by: "usr_sofia",  commit: { sha: "e1f2a3b", message: "feat: add 3DS2 support" },               created_at: "2025-04-08T16:45:00Z" },
  { id: "dep_012", service_id: "svc_search",         branch: "main",              environment: "production", status: "success",  duration_ms: 88300,  triggered_by: "usr_priya",  commit: { sha: "f2a3b4c", message: "fix: tokeniser unicode handling" },      created_at: "2025-04-08T14:20:00Z" },
];

// 7-day daily deployment counts for metrics
const DAILY_COUNTS = [
  { date: "2025-04-04", success: 34, failed: 2 },
  { date: "2025-04-05", success: 41, failed: 1 },
  { date: "2025-04-06", success: 28, failed: 4 },
  { date: "2025-04-07", success: 52, failed: 1 },
  { date: "2025-04-08", success: 47, failed: 0 },
  { date: "2025-04-09", success: 19, failed: 2 },
  { date: "2025-04-10", success: 46, failed: 2 },
];

const INCIDENTS = [
  { id: "inc_004", service_id: "svc_notifications", title: "SMS delivery failures exceeding 5%",                      severity: "high",   status: "open",     created_at: "2025-04-10T15:30:00Z", acknowledged_by: null,        acknowledged_at: null },
  { id: "inc_005", service_id: "svc_database",        title: "Primary DB connection pool exhaustion",                 severity: "high",   status: "resolved", created_at: "2025-04-09T22:15:00Z", acknowledged_by: "usr_sarah",   acknowledged_at: "2025-04-09T22:25:00Z" },
  { id: "inc_006", service_id: "svc_api_gateway",     title: "Rate limiting misconfiguration blocking legitimate traffic", severity: "medium", status: "open",     created_at: "2025-04-11T07:45:00Z", acknowledged_by: null,        acknowledged_at: null },
  { id: "inc_007", service_id: "svc_billing",         title: "Invoice generation job stuck in pending state",          severity: "medium", status: "resolved", created_at: "2025-04-08T14:00:00Z", acknowledged_by: "usr_alex",    acknowledged_at: "2025-04-08T14:12:00Z" },
  { id: "inc_008", service_id: "svc_inventory",       title: "Stock count mismatch after nightly batch sync",         severity: "low",    status: "open",     created_at: "2025-04-10T18:20:00Z", acknowledged_by: null,        acknowledged_at: null },
  { id: "inc_009", service_id: "svc_user_profile",    title: "Avatar upload failures due to S3 permission error",     severity: "medium", status: "resolved", created_at: "2025-04-09T11:30:00Z", acknowledged_by: "usr_marcus",  acknowledged_at: "2025-04-09T11:45:00Z" },
  { id: "inc_010", service_id: "svc_email",           title: "SMTP relay timeout causing delayed notifications",      severity: "high",   status: "open",     created_at: "2025-04-11T09:05:00Z", acknowledged_by: null,        acknowledged_at: null },
  { id: "inc_011", service_id: "svc_cache",           title: "Redis cluster node memory pressure warning",            severity: "low",    status: "resolved", created_at: "2025-04-10T03:10:00Z", acknowledged_by: "usr_diana",   acknowledged_at: "2025-04-10T03:22:00Z" },
  { id: "inc_012", service_id: "svc_logging",         title: "Log ingestion pipeline dropping ~10% of events",        severity: "medium", status: "open",     created_at: "2025-04-11T12:00:00Z", acknowledged_by: null,        acknowledged_at: null },
  { id: "inc_013", service_id: "svc_scheduler",       title: "Cron job overlap causing duplicate report generation",  severity: "low",    status: "resolved", created_at: "2025-04-08T20:45:00Z", acknowledged_by: "usr_alex",    acknowledged_at: "2025-04-08T21:00:00Z" },
];

const LEADERBOARD = [
  { rank: 1, user: USERS[0], deployments: 148, prs_merged: 42, incidents_resolved: 7,  score: 197 },
  { rank: 2, user: USERS[1], deployments: 134, prs_merged: 51, incidents_resolved: 5,  score: 190 },
  { rank: 3, user: USERS[4], deployments: 119, prs_merged: 38, incidents_resolved: 9,  score: 166 },
  { rank: 4, user: USERS[2], deployments: 97,  prs_merged: 29, incidents_resolved: 6,  score: 132 },
  { rank: 5, user: USERS[3], deployments: 88,  prs_merged: 22, incidents_resolved: 4,  score: 114 },
  { rank: 6, user: USERS[5], deployments: 74,  prs_merged: 18, incidents_resolved: 3,  score: 95  },
];

const DOCS = [
  { slug: "getting-started",        title: "Getting Started",           lastUpdated: "2025-03-15", body: "# Getting Started\n\nWelcome to DevMetrics. This guide walks you through connecting your first workspace and viewing deployment data.\n\n## Prerequisites\n\n- A GitHub or GitLab account\n- Admin access to at least one repository\n\n## Step 1: Create a workspace\n\nClick **New Workspace** from the dashboard and enter your organisation name." },
  { slug: "api-reference",          title: "API Reference",             lastUpdated: "2025-04-01", body: "# API Reference\n\nAll API endpoints are RESTful and return JSON. Authentication uses Bearer tokens.\n\n## Base URL\n\n```\nhttps://api.devmetrics.app/v1\n```\n\n## Authentication\n\nPass your API token in the Authorization header:\n\n```\nAuthorization: Bearer <token>\n```" },
  { slug: "embed-sdk",              title: "Embed SDK",                 lastUpdated: "2025-04-05", body: "# Embed SDK\n\nThe DevMetrics embed SDK lets you drop the dashboard into any React app.\n\n## Installation\n\n```bash\nnpm install @devmetrics/embed\n```\n\n## Basic usage\n\n```tsx\nimport { DevMetricsWidget } from '@devmetrics/embed'\n\nexport default function Page() {\n  return <DevMetricsWidget workspaceId=\"ws_acme\" />\n}\n```" },
  { slug: "webhooks",               title: "Webhooks",                  lastUpdated: "2025-03-28", body: "# Webhooks\n\nDevMetrics can send POST requests to your server when events occur.\n\n## Supported events\n\n- `deployment.started`\n- `deployment.success`\n- `deployment.failed`\n- `incident.created`\n- `incident.resolved`" },
  { slug: "rendering-strategies",   title: "Rendering Strategies",      lastUpdated: "2025-04-08", body: "# Rendering Strategies\n\nDevMetrics uses Next.js App Router with multiple rendering strategies depending on the data freshness requirements of each page." },
  { slug: "rate-limits",            title: "Rate Limits",               lastUpdated: "2025-03-20", body: "# Rate Limits\n\nAPI requests are limited to 1000 per hour per workspace. When exceeded, the API returns HTTP 429 with a `Retry-After` header." },
];

// ─── Helper ───────────────────────────────────────────────────
function paginate(arr, page = 1, limit = 20) {
  const p = Math.max(1, parseInt(page));
  const l = Math.min(100, Math.max(1, parseInt(limit)));
  const start = (p - 1) * l;
  return {
    data: arr.slice(start, start + l),
    pagination: { page: p, limit: l, total: arr.length, has_more: start + l < arr.length },
  };
}

function resolveService(svc) {
  const owner = USERS.find((u) => u.id === svc.owner) || null;
  return { ...svc, owner };
}

function resolveDeployment(dep) {
  const service = SERVICES.find((s) => s.id === dep.service_id) || null;
  const triggered_by = USERS.find((u) => u.id === dep.triggered_by) || null;
  return { ...dep, service, triggered_by };
}

// ─── Routes ───────────────────────────────────────────────────

// Health check
app.get("/", (req, res) => {
  res.json({
    name: "DevMetrics Mock API",
    version: "1.0.0",
    status: "ok",
    endpoints: [
      "GET  /api/deployments",
      "POST /api/deployments",
      "GET  /api/services",
      "GET  /api/metrics",
      "GET  /api/metrics/stream",
      "GET  /api/leaderboard",
      "GET  /api/incidents",
      "PATCH /api/incidents/:id/acknowledge",
      "GET  /api/docs",
      "GET  /api/docs/:slug",
      "POST /api/revalidate",
    ],
  });
});

// GET /api/deployments
app.get("/api/deployments", async (req, res) => {
  await latency();
  const { page = 1, limit = 20, status, workspace_id } = req.query;
  let results = DEPLOYMENTS.map(resolveDeployment);
  if (status) results = results.filter((d) => d.status === status);
  res.json(paginate(results, page, limit));
});

// POST /api/deployments
app.post("/api/deployments", async (req, res) => {
  await latency();
  const { serviceId, branch, environment } = req.body || {};
  if (!serviceId || !branch || !environment) {
    return res.status(400).json({ error: "serviceId, branch, and environment are required" });
  }
  const service = SERVICES.find((s) => s.id === serviceId);
  if (!service) return res.status(404).json({ error: "Service not found" });

  const newDep = {
    id: `dep_${Date.now()}`,
    service_id: serviceId,
    branch,
    environment,
    status: "running",
    duration_ms: null,
    triggered_by: "usr_riya",
    commit: { sha: Math.random().toString(16).slice(2, 9), message: `deploy: ${branch}` },
    created_at: new Date().toISOString(),
    service,
    triggered_by_user: USERS[0],
  };
  DEPLOYMENTS.unshift({ ...newDep, triggered_by: "usr_riya" });

  // Simulate completion after 3s
  setTimeout(() => {
    const dep = DEPLOYMENTS.find((d) => d.id === newDep.id);
    if (dep) {
      dep.status = "success";
      dep.duration_ms = 60000 + Math.floor(Math.random() * 60000);
    }
  }, 3000);

  res.status(201).json(newDep);
});

// GET /api/services
app.get("/api/services", async (req, res) => {
  await latency();
  res.json({ data: SERVICES.map(resolveService) });
});

// GET /api/metrics
app.get("/api/metrics", async (req, res) => {
  await latency();
  const totalToday = DAILY_COUNTS[DAILY_COUNTS.length - 1];
  const allSuccess = DAILY_COUNTS.reduce((a, d) => a + d.success, 0);
  const allFailed  = DAILY_COUNTS.reduce((a, d) => a + d.failed, 0);
  const total = allSuccess + allFailed;
  const avgBuildMs = Math.round(
    DEPLOYMENTS.filter((d) => d.duration_ms).reduce((a, d) => a + d.duration_ms, 0) /
    DEPLOYMENTS.filter((d) => d.duration_ms).length
  );
  res.json({
    deployments_today: totalToday.success + totalToday.failed,
    success_rate: parseFloat(((allSuccess / total) * 100).toFixed(1)),
    avg_build_ms: avgBuildMs,
    active_incidents: INCIDENTS.filter((i) => i.status === "open").length,
    daily_counts: DAILY_COUNTS,
  });
});

// GET /api/metrics/stream  — Server-Sent Events
app.get("/api/metrics/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const events = [
    { type: "metric_update",      data: { success_rate: 97.2, active_deployments: 3, active_incidents: 2 } },
    { type: "deployment_started", data: { service: "api-gateway", environment: "production", branch: "main", triggered_by: "Riya Desai" } },
    { type: "deployment_success", data: { service: "api-gateway", environment: "production", duration_ms: 72340 } },
    { type: "build_failed",       data: { service: "payments-v2", environment: "production", error: "TypeScript error in gateway.ts:88 — Type error" } },
    { type: "service_alert",      data: { severity: "high", service: "payments-v2", message: "p99 latency 840ms — SLA threshold 500ms" } },
    { type: "metric_update",      data: { success_rate: 97.4, active_deployments: 2, active_incidents: 2 } },
    { type: "deployment_started", data: { service: "search-service", environment: "staging", branch: "feat/vector-search", triggered_by: "Priya Nair" } },
    { type: "service_alert",      data: { severity: "medium", service: "search-service", message: "Error rate elevated — 2.1% 503s on /search" } },
  ];

  let i = 0;
  const send = () => {
    const event = events[i % events.length];
    res.write(`data: ${JSON.stringify({ ...event.data, type: event.type, ts: Date.now() })}\n\n`);
    i++;
  };

  send();
  const interval = setInterval(send, 3000);

  req.on("close", () => {
    clearInterval(interval);
    res.end();
  });
});

// GET /api/leaderboard
app.get("/api/leaderboard", async (req, res) => {
  await latency();
  res.json({ data: LEADERBOARD });
});

// GET /api/incidents
app.get("/api/incidents", async (req, res) => {
  await latency();
  const { status } = req.query;
  let results = INCIDENTS.map((inc) => ({
    ...inc,
    service: SERVICES.find((s) => s.id === inc.service_id) || null,
  }));
  if (status) results = results.filter((i) => i.status === status);
  res.json({ data: results });
});

// PATCH /api/incidents/:id/acknowledge
app.patch("/api/incidents/:id/acknowledge", async (req, res) => {
  await latency();
  const inc = INCIDENTS.find((i) => i.id === req.params.id);
  if (!inc) return res.status(404).json({ error: "Incident not found" });
  const { acknowledged_by } = req.body || {};
  if (!acknowledged_by) return res.status(400).json({ error: "acknowledged_by is required" });
  inc.acknowledged_by = acknowledged_by;
  inc.acknowledged_at = new Date().toISOString();
  inc.status = "acknowledged";
  res.json({ data: { ...inc, service: SERVICES.find((s) => s.id === inc.service_id) } });
});

// GET /api/docs  — returns slug list for generateStaticParams
app.get("/api/docs", async (req, res) => {
  await latency();
  res.json({ data: DOCS.map(({ slug, title, lastUpdated }) => ({ slug, title, lastUpdated })) });
});

// GET /api/docs/:slug
app.get("/api/docs/:slug", async (req, res) => {
  await latency();
  const doc = DOCS.find((d) => d.slug === req.params.slug);
  if (!doc) return res.status(404).json({ error: "Doc not found" });
  res.json({ data: doc });
});

// POST /api/revalidate  — On-demand ISR webhook
app.post("/api/revalidate", async (req, res) => {
  await latency();
  const secret = req.headers["x-revalidate-secret"];
  if (!secret || secret !== (process.env.REVALIDATE_SECRET || "deveval-secret-2025")) {
    return res.status(401).json({ error: "Invalid or missing x-revalidate-secret header" });
  }
  const { path } = req.body || {};
  res.json({
    revalidated: true,
    path: path || "/leaderboard",
    revalidated_at: new Date().toISOString(),
    message: "Cache cleared. Next request will regenerate the page.",
  });
});

// ─── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`DevMetrics mock API running on http://localhost:${PORT}`);
});
