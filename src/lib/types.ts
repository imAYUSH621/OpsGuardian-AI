// ==========================================
// OpsGuardian AI — Core Type Definitions
// ==========================================

// ===== Incident Types =====
export interface Incident {
    id: string;
    name: string;
    severity: "critical" | "high" | "medium" | "low";
    status: "active" | "investigating" | "resolved";
    startTime: string;
    resolvedTime?: string;
    rootCause?: string;
    mttrSeconds?: number;
    affectedServices: string[];
}

// ===== Event Types =====
export interface IncidentEvent {
    id: string;
    incidentId: string;
    service: string;
    type: "log" | "metric" | "alert" | "deploy" | "config";
    severity: "critical" | "high" | "medium" | "low" | "info";
    message: string;
    timestamp: string;
    anomalyScore: number;
    clusterId?: string;
    metadata?: Record<string, unknown>;
}

// ===== Hypothesis Types =====
export interface Hypothesis {
    id: string;
    incidentId: string;
    description: string;
    rootCause: string;
    confidence: number;
    supportingEventIds: string[];
    historicalMatchId?: string;
    affectedServices: string[];
    timeline: TimelineEntry[];
    uncertainties: string[];
    citations: Citation[];
    verificationStatus: "verified" | "unverified" | "contradicted";
    createdAt: string;
}

export interface TimelineEntry {
    timestamp: string;
    event: string;
    eventId: string;
    service: string;
    type: "cause" | "effect" | "symptom" | "context";
}

// ===== Citation Types (Anti-Hallucination) =====
export interface Citation {
    claim: string;
    sourceType: "log" | "metric" | "alert" | "historical" | "config";
    sourceId: string;
    sourceTimestamp: string;
    relevanceScore: number;
    snippet: string;
}

// ===== Confidence Score =====
export interface ConfidenceScore {
    overall: number;
    breakdown: {
        groundingConfidence: number;
        evidenceConfidence: number;
        historicalConfidence: number;
        signalDensity: number;
        temporalCoherence: number;
    };
    level: "high" | "medium" | "low" | "uncertain";
    explanation: string;
}

// ===== Historical Incident =====
export interface HistoricalIncident {
    id: string;
    summary: string;
    rootCause: string;
    resolution: string;
    mttrSeconds: number;
    affectedServices: string[];
    similarity: number;
    occurredAt: string;
}

// ===== Cluster Types =====
export interface EventCluster {
    id: string;
    incidentId: string;
    summary: string;
    eventIds: string[];
    relevanceScore: number;
    service: string;
}

// ===== Workflow/Remediation Types =====
export interface RemediationAction {
    id: string;
    type: "scale" | "rollback" | "restart" | "notify" | "ticket" | "custom";
    description: string;
    status: "pending" | "executing" | "completed" | "failed";
    triggeredAt: string;
    completedAt?: string;
    result?: string;
}

// ===== Agent Reasoning =====
export interface AgentStep {
    id: string;
    step: number;
    action: "detect" | "correlate" | "search" | "hypothesize" | "verify" | "remediate";
    tool: "esql" | "search" | "workflow" | "reasoning";
    input: string;
    output: string;
    timestamp: string;
    durationMs: number;
    status: "running" | "completed" | "failed";
}

// ===== Provider Types =====
export interface ProviderHealth {
    name: string;
    status: "healthy" | "degraded" | "unhealthy";
    latencyMs: number;
    message?: string;
}

export type ProviderType =
    | "search"
    | "llm"
    | "analytics"
    | "workflow"
    | "embedding"
    | "notification";

// ===== Search Types =====
export interface SearchQuery {
    query: string;
    filters?: Record<string, unknown>;
    size?: number;
    from?: number;
}

export interface SearchResult {
    id: string;
    score: number;
    source: Record<string, unknown>;
    highlights?: Record<string, string[]>;
}

export interface HybridWeights {
    textWeight: number;
    vectorWeight: number;
}

// ===== LLM Types =====
export interface LLMOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    systemPrompt?: string;
}

export interface LLMResponse {
    content: string;
    tokenUsage?: {
        prompt: number;
        completion: number;
        total: number;
    };
}

export interface StructuredResponse<T = unknown> {
    data: T;
    raw: string;
}

// ===== Analytics Types =====
export interface AnalyticsResult {
    columns: { name: string; type: string }[];
    rows: unknown[][];
    totalHits: number;
}

export interface AggregationParams {
    index: string;
    field: string;
    aggregation: "count" | "avg" | "max" | "min" | "sum" | "terms";
    timeRange?: { from: string; to: string };
}

export interface AggregationResult {
    value: number | Record<string, number>;
}

export interface AnomalyParams {
    index: string;
    field: string;
    timeRange: { from: string; to: string };
    threshold?: number;
}

export interface AnomalyResult {
    timestamp: string;
    value: number;
    expected: number;
    anomalyScore: number;
    isAnomaly: boolean;
}

// ===== Workflow Types =====
export interface WorkflowResult {
    executionId: string;
    status: "triggered" | "running" | "completed" | "failed";
    message: string;
}

export interface WorkflowStatus {
    executionId: string;
    status: "running" | "completed" | "failed";
    steps: { name: string; status: string }[];
}

// ===== Notification Types =====
export interface NotificationMessage {
    title: string;
    body: string;
    severity: "critical" | "high" | "medium" | "low" | "info";
    metadata?: Record<string, unknown>;
}

// ===== Demo Mode Types =====
export interface DemoSequence {
    events: DemoEvent[];
    hypothesis: Hypothesis;
    agentSteps: AgentStep[];
    remediationActions: RemediationAction[];
    historicalMatch: HistoricalIncident;
    mttrComparison: {
        before: number;
        after: number;
        improvement: number;
    };
}

export interface DemoEvent {
    event: IncidentEvent;
    delayMs: number;
}

// ===== Grounding/Evidence Types (Anti-Hallucination) =====
export interface GroundingResult {
    isGrounded: boolean;
    groundedClaims: { claim: string; evidence: string; sourceId: string }[];
    ungroundedClaims: string[];
    groundingScore: number;
}

export interface EvidenceResult {
    isVerified: boolean;
    supportingEvents: IncidentEvent[];
    contradictingEvents: IncidentEvent[];
    evidenceStrength: number;
    verificationQuery: string;
}

// ===== Dashboard State =====
export interface DashboardState {
    incident: Incident | null;
    events: IncidentEvent[];
    clusters: EventCluster[];
    hypothesis: Hypothesis | null;
    confidence: ConfidenceScore | null;
    agentSteps: AgentStep[];
    remediationActions: RemediationAction[];
    historicalMatches: HistoricalIncident[];
    demoMode: boolean;
    isAnalyzing: boolean;
    phase: "idle" | "ingesting" | "analyzing" | "correlating" | "hypothesizing" | "verifying" | "remediating" | "resolved";
}
