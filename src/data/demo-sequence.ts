// ==========================================
// OpsGuardian AI — Demo Mode Data
// Deterministic incident replay for reliable demos
// ==========================================

import type {
    Incident,
    IncidentEvent,
    Hypothesis,
    AgentStep,
    RemediationAction,
    HistoricalIncident,
    ConfidenceScore,
    EventCluster,
    Citation,
    DemoEvent,
} from "@/lib/types";

// ===== The Incident =====
export const demoIncident: Incident = {
    id: "inc-demo-001",
    name: "Production API Gateway Cascade Failure",
    severity: "critical",
    status: "active",
    startTime: new Date(Date.now() - 300000).toISOString(),
    affectedServices: [
        "api-gateway",
        "auth-service",
        "order-service",
        "payment-service",
        "database-primary",
    ],
};

// ===== Event Stream (ordered by timestamp) =====
const baseTime = Date.now() - 300000;

export const demoEvents: IncidentEvent[] = [
    {
        id: "evt-001",
        incidentId: "inc-demo-001",
        service: "deployment-pipeline",
        type: "deploy",
        severity: "info",
        message: "Deployment v2.4.7 started for api-gateway service",
        timestamp: new Date(baseTime).toISOString(),
        anomalyScore: 0.1,
        metadata: { version: "2.4.7", deployer: "ci-pipeline" },
    },
    {
        id: "evt-002",
        incidentId: "inc-demo-001",
        service: "deployment-pipeline",
        type: "config",
        severity: "info",
        message: "Config update: connection_pool_size changed from 100 to 10",
        timestamp: new Date(baseTime + 5000).toISOString(),
        anomalyScore: 0.85,
        clusterId: "cluster-root",
        metadata: { key: "connection_pool_size", old: 100, new: 10 },
    },
    {
        id: "evt-003",
        incidentId: "inc-demo-001",
        service: "api-gateway",
        type: "metric",
        severity: "medium",
        message: "Response latency increased: p99 = 2340ms (baseline: 120ms)",
        timestamp: new Date(baseTime + 30000).toISOString(),
        anomalyScore: 0.72,
        clusterId: "cluster-latency",
    },
    {
        id: "evt-004",
        incidentId: "inc-demo-001",
        service: "api-gateway",
        type: "log",
        severity: "high",
        message: "Connection pool exhausted — queuing requests. Active connections: 10/10",
        timestamp: new Date(baseTime + 45000).toISOString(),
        anomalyScore: 0.91,
        clusterId: "cluster-root",
    },
    {
        id: "evt-005",
        incidentId: "inc-demo-001",
        service: "auth-service",
        type: "alert",
        severity: "high",
        message: "Health check failures: auth-service returning 503 for 45s",
        timestamp: new Date(baseTime + 60000).toISOString(),
        anomalyScore: 0.78,
        clusterId: "cluster-cascade",
    },
    {
        id: "evt-006",
        incidentId: "inc-demo-001",
        service: "api-gateway",
        type: "metric",
        severity: "critical",
        message: "CPU utilization spike: 94% (baseline: 35%). Thread pool saturated.",
        timestamp: new Date(baseTime + 75000).toISOString(),
        anomalyScore: 0.95,
        clusterId: "cluster-latency",
    },
    {
        id: "evt-007",
        incidentId: "inc-demo-001",
        service: "order-service",
        type: "log",
        severity: "high",
        message: "Timeout waiting for api-gateway response: 30s exceeded. Retry 3/3 failed.",
        timestamp: new Date(baseTime + 90000).toISOString(),
        anomalyScore: 0.82,
        clusterId: "cluster-cascade",
    },
    {
        id: "evt-008",
        incidentId: "inc-demo-001",
        service: "payment-service",
        type: "alert",
        severity: "critical",
        message: "Transaction failures: 847 failed payments in last 60s. Revenue impact detected.",
        timestamp: new Date(baseTime + 105000).toISOString(),
        anomalyScore: 0.97,
        clusterId: "cluster-cascade",
    },
    {
        id: "evt-009",
        incidentId: "inc-demo-001",
        service: "database-primary",
        type: "metric",
        severity: "high",
        message: "Connection queue depth: 245 (normal: 5). Slow query rate +340%.",
        timestamp: new Date(baseTime + 120000).toISOString(),
        anomalyScore: 0.88,
        clusterId: "cluster-cascade",
    },
    {
        id: "evt-010",
        incidentId: "inc-demo-001",
        service: "monitoring",
        type: "alert",
        severity: "critical",
        message: "PagerDuty: CRITICAL — Multiple service degradation detected. On-call notified.",
        timestamp: new Date(baseTime + 135000).toISOString(),
        anomalyScore: 0.65,
        clusterId: "cluster-cascade",
    },
    {
        id: "evt-011",
        incidentId: "inc-demo-001",
        service: "api-gateway",
        type: "log",
        severity: "critical",
        message: "OOM Kill: api-gateway-pod-7d4f2 terminated. Memory limit 2Gi exceeded.",
        timestamp: new Date(baseTime + 150000).toISOString(),
        anomalyScore: 0.98,
        clusterId: "cluster-latency",
    },
    {
        id: "evt-012",
        incidentId: "inc-demo-001",
        service: "load-balancer",
        type: "metric",
        severity: "critical",
        message: "5xx error rate: 73.2% (baseline: 0.1%). Circuit breaker OPEN.",
        timestamp: new Date(baseTime + 165000).toISOString(),
        anomalyScore: 0.99,
        clusterId: "cluster-cascade",
    },
];

// ===== Demo Event Sequence (with delays for animation) =====
export const demoEventSequence: DemoEvent[] = demoEvents.map((event, i) => ({
    event,
    delayMs: i < 2 ? 800 : i < 6 ? 600 : 400,
}));

// ===== Event Clusters =====
export const demoClusters: EventCluster[] = [
    {
        id: "cluster-root",
        incidentId: "inc-demo-001",
        summary: "Configuration change reduced connection pool from 100 to 10 during deployment v2.4.7",
        eventIds: ["evt-002", "evt-004"],
        relevanceScore: 0.98,
        service: "deployment-pipeline",
    },
    {
        id: "cluster-latency",
        incidentId: "inc-demo-001",
        summary: "API Gateway resource exhaustion — latency spike, CPU saturation, OOM kills",
        eventIds: ["evt-003", "evt-006", "evt-011"],
        relevanceScore: 0.85,
        service: "api-gateway",
    },
    {
        id: "cluster-cascade",
        incidentId: "inc-demo-001",
        summary: "Downstream service cascade — auth failures, payment timeouts, database queueing",
        eventIds: ["evt-005", "evt-007", "evt-008", "evt-009", "evt-010", "evt-012"],
        relevanceScore: 0.72,
        service: "multiple",
    },
];

// ===== Root Cause Hypothesis =====
export const demoHypothesis: Hypothesis = {
    id: "hyp-001",
    incidentId: "inc-demo-001",
    description:
        "Deployment v2.4.7 introduced a misconfigured connection_pool_size (changed from 100 to 10), causing the API Gateway to exhaust available connections within 30 seconds of deployment. This triggered a cascade failure across all dependent services.",
    rootCause:
        "Config change in deployment v2.4.7: connection_pool_size reduced from 100 to 10",
    confidence: 94,
    supportingEventIds: ["evt-001", "evt-002", "evt-004", "evt-006", "evt-011"],
    historicalMatchId: "hist-001",
    affectedServices: [
        "api-gateway",
        "auth-service",
        "order-service",
        "payment-service",
        "database-primary",
    ],
    timeline: [
        {
            timestamp: new Date(baseTime).toISOString(),
            event: "Deployment v2.4.7 initiated",
            eventId: "evt-001",
            service: "deployment-pipeline",
            type: "cause",
        },
        {
            timestamp: new Date(baseTime + 5000).toISOString(),
            event: "Connection pool size changed: 100 → 10 (ROOT CAUSE)",
            eventId: "evt-002",
            service: "deployment-pipeline",
            type: "cause",
        },
        {
            timestamp: new Date(baseTime + 30000).toISOString(),
            event: "API Gateway latency spike detected (p99: 2340ms)",
            eventId: "evt-003",
            service: "api-gateway",
            type: "symptom",
        },
        {
            timestamp: new Date(baseTime + 45000).toISOString(),
            event: "Connection pool exhausted — all 10 connections in use",
            eventId: "evt-004",
            service: "api-gateway",
            type: "effect",
        },
        {
            timestamp: new Date(baseTime + 105000).toISOString(),
            event: "Cascade: 847 payment failures detected",
            eventId: "evt-008",
            service: "payment-service",
            type: "effect",
        },
        {
            timestamp: new Date(baseTime + 150000).toISOString(),
            event: "API Gateway pod OOM killed",
            eventId: "evt-011",
            service: "api-gateway",
            type: "effect",
        },
    ],
    uncertainties: [
        "Cannot confirm if deployment also changed other environment variables",
        "Database slow query increase may have pre-existing component",
    ],
    citations: [
        {
            claim: "connection_pool_size was changed from 100 to 10",
            sourceType: "config",
            sourceId: "evt-002",
            sourceTimestamp: new Date(baseTime + 5000).toISOString(),
            relevanceScore: 0.99,
            snippet: "Config update: connection_pool_size changed from 100 to 10",
        },
        {
            claim: "Connection pool exhausted within 45 seconds",
            sourceType: "log",
            sourceId: "evt-004",
            sourceTimestamp: new Date(baseTime + 45000).toISOString(),
            relevanceScore: 0.95,
            snippet: "Connection pool exhausted — queuing requests. Active connections: 10/10",
        },
        {
            claim: "847 payment failures occurred",
            sourceType: "alert",
            sourceId: "evt-008",
            sourceTimestamp: new Date(baseTime + 105000).toISOString(),
            relevanceScore: 0.92,
            snippet: "Transaction failures: 847 failed payments in last 60s",
        },
        {
            claim: "API Gateway resource exhaustion led to OOM",
            sourceType: "log",
            sourceId: "evt-011",
            sourceTimestamp: new Date(baseTime + 150000).toISOString(),
            relevanceScore: 0.90,
            snippet: "OOM Kill: api-gateway-pod-7d4f2 terminated. Memory limit 2Gi exceeded.",
        },
    ],
    verificationStatus: "verified",
    createdAt: new Date().toISOString(),
};

// ===== Confidence Score (evolving) =====
export const demoConfidenceStages: ConfidenceScore[] = [
    {
        overall: 15,
        breakdown: {
            groundingConfidence: 0.2,
            evidenceConfidence: 0.1,
            historicalConfidence: 0,
            signalDensity: 0.1,
            temporalCoherence: 0.1,
        },
        level: "uncertain",
        explanation: "Initial signal detection — insufficient data for hypothesis",
    },
    {
        overall: 35,
        breakdown: {
            groundingConfidence: 0.4,
            evidenceConfidence: 0.3,
            historicalConfidence: 0,
            signalDensity: 0.3,
            temporalCoherence: 0.4,
        },
        level: "low",
        explanation: "Correlation emerging — deployment event coincides with latency spike",
    },
    {
        overall: 58,
        breakdown: {
            groundingConfidence: 0.6,
            evidenceConfidence: 0.5,
            historicalConfidence: 0.3,
            signalDensity: 0.6,
            temporalCoherence: 0.7,
        },
        level: "low",
        explanation: "Strong correlation — config change directly precedes resource exhaustion",
    },
    {
        overall: 78,
        breakdown: {
            groundingConfidence: 0.8,
            evidenceConfidence: 0.75,
            historicalConfidence: 0.7,
            signalDensity: 0.8,
            temporalCoherence: 0.85,
        },
        level: "medium",
        explanation: "Historical match found — similar incident 3 months ago with same root cause",
    },
    {
        overall: 94,
        breakdown: {
            groundingConfidence: 0.95,
            evidenceConfidence: 0.92,
            historicalConfidence: 0.9,
            signalDensity: 0.95,
            temporalCoherence: 0.98,
        },
        level: "high",
        explanation: "High confidence — root cause verified: config misconfiguration during deployment v2.4.7",
    },
];

// ===== Agent Reasoning Steps =====
export const demoAgentSteps: AgentStep[] = [
    {
        id: "step-001",
        step: 1,
        action: "detect",
        tool: "esql",
        input: "FROM opsguardian-events | WHERE anomaly_score > 0.7 | STATS count=COUNT(*) BY service | SORT count DESC",
        output: "Detected 8 anomalous events across 5 services. Highest concentration: api-gateway (4 events)",
        timestamp: new Date(baseTime + 170000).toISOString(),
        durationMs: 234,
        status: "completed",
    },
    {
        id: "step-002",
        step: 2,
        action: "correlate",
        tool: "esql",
        input: "FROM opsguardian-events | WHERE service == 'deployment-pipeline' | SORT timestamp ASC",
        output: "Found deployment event (v2.4.7) at T+0s with config change: connection_pool_size 100→10 at T+5s. Temporal correlation with anomaly onset: 25s later",
        timestamp: new Date(baseTime + 175000).toISOString(),
        durationMs: 187,
        status: "completed",
    },
    {
        id: "step-003",
        step: 3,
        action: "search",
        tool: "search",
        input: "Vector search: 'connection pool exhaustion after deployment config change' on historical incidents index",
        output: "Found 1 similar incident from 3 months ago (similarity: 0.92). Root cause was identical: connection pool misconfiguration during deployment. Resolution: rollback + pool size correction.",
        timestamp: new Date(baseTime + 180000).toISOString(),
        durationMs: 312,
        status: "completed",
    },
    {
        id: "step-004",
        step: 4,
        action: "hypothesize",
        tool: "reasoning",
        input: "Given: deployment v2.4.7 changed connection_pool_size from 100 to 10. 25s later, connection pool exhaustion. Cascade failure across 5 services. Historical match with 92% similarity. Generate root cause hypothesis.",
        output: "Root Cause: Deployment v2.4.7 introduced misconfigured connection_pool_size (100→10), causing API Gateway connection exhaustion and cascade failure. Confidence: 94%. All claims grounded in event data.",
        timestamp: new Date(baseTime + 185000).toISOString(),
        durationMs: 1523,
        status: "completed",
    },
    {
        id: "step-005",
        step: 5,
        action: "verify",
        tool: "esql",
        input: "FROM opsguardian-events | WHERE cluster_id == 'cluster-root' | EVAL is_config_change = (type == 'config') | STATS config_events=COUNT(*) BY is_config_change",
        output: "Verification: 2 events in root cause cluster. Config change event confirmed. Connection exhaustion event confirmed 40s after config change. No contradicting evidence found. Grounding score: 0.95",
        timestamp: new Date(baseTime + 190000).toISOString(),
        durationMs: 156,
        status: "completed",
    },
    {
        id: "step-006",
        step: 6,
        action: "remediate",
        tool: "workflow",
        input: "Trigger remediation workflow: 1) Rollback api-gateway to v2.4.6, 2) Restore connection_pool_size to 100, 3) Scale api-gateway pods to 5 replicas, 4) Notify on-call team",
        output: "Workflow triggered successfully. Rollback initiated. ETA: 45 seconds. On-call team notified via PagerDuty.",
        timestamp: new Date(baseTime + 195000).toISOString(),
        durationMs: 892,
        status: "completed",
    },
];

// ===== Remediation Actions =====
export const demoRemediationActions: RemediationAction[] = [
    {
        id: "rem-001",
        type: "rollback",
        description: "Rollback api-gateway from v2.4.7 to v2.4.6",
        status: "completed",
        triggeredAt: new Date(baseTime + 195000).toISOString(),
        completedAt: new Date(baseTime + 240000).toISOString(),
        result: "Deployment v2.4.6 restored successfully",
    },
    {
        id: "rem-002",
        type: "restart",
        description: "Restore connection_pool_size to 100 and restart api-gateway",
        status: "completed",
        triggeredAt: new Date(baseTime + 200000).toISOString(),
        completedAt: new Date(baseTime + 230000).toISOString(),
        result: "Configuration restored. Connection pool: 100 active connections available.",
    },
    {
        id: "rem-003",
        type: "scale",
        description: "Scale api-gateway to 5 replicas for recovery",
        status: "completed",
        triggeredAt: new Date(baseTime + 205000).toISOString(),
        completedAt: new Date(baseTime + 250000).toISOString(),
        result: "5/5 pods running. Health checks passing.",
    },
    {
        id: "rem-004",
        type: "notify",
        description: "Notify on-call team via PagerDuty with root cause analysis",
        status: "completed",
        triggeredAt: new Date(baseTime + 195000).toISOString(),
        completedAt: new Date(baseTime + 196000).toISOString(),
        result: "PagerDuty incident updated with root cause and remediation steps",
    },
];

// ===== Historical Match =====
export const demoHistoricalMatch: HistoricalIncident = {
    id: "hist-001",
    summary:
        "API Gateway cascade failure caused by connection pool misconfiguration during deployment v2.3.1",
    rootCause: "connection_pool_size set to 5 instead of 100 in deployment config",
    resolution:
        "Rolled back deployment. Added connection_pool_size validation to CI/CD pipeline. Added minimum threshold alert.",
    mttrSeconds: 2700,
    affectedServices: ["api-gateway", "auth-service", "order-service"],
    similarity: 0.92,
    occurredAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
};

// ===== MTTR Comparison =====
export const demoMTTRComparison = {
    before: 2700, // 45 minutes (historical incident)
    after: 120,   // 2 minutes (with OpsGuardian)
    improvement: 96, // 96% faster
    historicalIncidents: [
        { date: "2025-11-15", mttr: 3200, withAgent: false },
        { date: "2025-12-03", mttr: 2800, withAgent: false },
        { date: "2026-01-18", mttr: 2400, withAgent: false },
        { date: "2026-02-27", mttr: 120, withAgent: true },
    ],
};
