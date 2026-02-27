# 🚀 OpsGuardian AI — Enhanced Startup-Grade Architecture

## DESIGN PRINCIPLES

1. **Provider-Agnostic** — Every external dependency is behind an interface. Swap Elasticsearch for OpenSearch, Pinecone, Weaviate. Swap OpenAI for Anthropic, Gemini, local models. Zero lock-in.
2. **Anti-Hallucination First** — Every AI output is grounded, verified, cited, and confidence-scored before reaching the user.
3. **Startup-Grade Scalable** — Event-driven, modular, horizontally scalable. Ready for 10 users or 10 million.
4. **Future-Proof** — Plugin architecture for new data sources, tools, providers, and integrations.
5. **Hackathon-Winning** — Despite enterprise design, the demo is demo-mode safe with deterministic fallbacks.

---

## 1. PROVIDER ABSTRACTION LAYER (THE SWAP ENGINE)

### 1.1 Architecture Pattern: Adapter + Strategy

Every external dependency is behind a **TypeScript interface**. Concrete implementations are injected via a **Provider Registry**. Swapping providers = changing one config line.

```mermaid
flowchart TD
    A[Application Core] --> B[Provider Registry]
    
    B --> C[Search Provider Interface]
    C --> C1[Elasticsearch Adapter]
    C --> C2[OpenSearch Adapter]
    C --> C3[Pinecone Adapter]
    C --> C4[Weaviate Adapter]
    C --> C5[Meilisearch Adapter]
    
    B --> D[LLM Provider Interface]
    D --> D1[OpenAI Adapter]
    D --> D2[Anthropic Adapter]
    D --> D3[Google Gemini Adapter]
    D --> D4[Local Ollama Adapter]
    D --> D5[Azure OpenAI Adapter]
    
    B --> E[Analytics Provider Interface]
    E --> E1[Elasticsearch ES|QL Adapter]
    E --> E2[ClickHouse Adapter]
    E --> E3[BigQuery Adapter]
    
    B --> F[Workflow Provider Interface]
    F --> F1[Elastic Workflows Adapter]
    F --> F2[Temporal Adapter]
    F --> F3[n8n Adapter]
    F --> F4[Custom Webhook Adapter]
    
    B --> G[Embedding Provider Interface]
    G --> G1[OpenAI Embeddings Adapter]
    G --> G2[Cohere Adapter]
    G --> G3[HuggingFace Adapter]
    G --> G4[Local Sentence Transformers Adapter]
    
    B --> H[Notification Provider Interface]
    H --> H1[Slack Adapter]
    H --> H2[PagerDuty Adapter]
    H --> H3[Email Adapter]
    H --> H4[Webhook Adapter]

    style B fill:#f96,stroke:#333,stroke-width:3px
```

### 1.2 Provider Interfaces (TypeScript)

```typescript
// Search Provider Interface
interface ISearchProvider {
  name: string;
  index(documents: Document[]): Promise<void>;
  search(query: SearchQuery): Promise<SearchResult[]>;
  vectorSearch(embedding: number[], topK: number): Promise<SearchResult[]>;
  hybridSearch(query: string, embedding: number[], weights: HybridWeights): Promise<SearchResult[]>;
  delete(ids: string[]): Promise<void>;
  healthCheck(): Promise<ProviderHealth>;
}

// LLM Provider Interface
interface ILLMProvider {
  name: string;
  complete(prompt: string, options: LLMOptions): Promise<LLMResponse>;
  stream(prompt: string, options: LLMOptions): AsyncIterable<string>;
  structured(prompt: string, schema: JSONSchema, options: LLMOptions): Promise<StructuredResponse>;
  healthCheck(): Promise<ProviderHealth>;
}

// Analytics Provider Interface
interface IAnalyticsProvider {
  name: string;
  query(query: string): Promise<AnalyticsResult>;
  aggregate(params: AggregationParams): Promise<AggregationResult>;
  detectAnomalies(params: AnomalyParams): Promise<AnomalyResult[]>;
  healthCheck(): Promise<ProviderHealth>;
}

// Workflow Provider Interface
interface IWorkflowProvider {
  name: string;
  trigger(workflow: string, params: Record<string, unknown>): Promise<WorkflowResult>;
  status(executionId: string): Promise<WorkflowStatus>;
  cancel(executionId: string): Promise<void>;
  healthCheck(): Promise<ProviderHealth>;
}

// Embedding Provider Interface
interface IEmbeddingProvider {
  name: string;
  dimensions: number;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
  healthCheck(): Promise<ProviderHealth>;
}

// Notification Provider Interface
interface INotificationProvider {
  name: string;
  send(channel: string, message: NotificationMessage): Promise<void>;
  healthCheck(): Promise<ProviderHealth>;
}
```

### 1.3 Provider Registry Pattern

```typescript
// Provider Registry — The Swap Engine
class ProviderRegistry {
  private providers: Map<string, any> = new Map();
  
  register<T>(type: ProviderType, provider: T): void;
  get<T>(type: ProviderType): T;
  swap<T>(type: ProviderType, newProvider: T): void;
  healthCheckAll(): Promise<HealthReport>;
}

// Configuration-driven provider selection
// .env or config file:
// SEARCH_PROVIDER=elasticsearch  (or: opensearch, pinecone, weaviate)
// LLM_PROVIDER=openai            (or: anthropic, gemini, ollama)  
// ANALYTICS_PROVIDER=elasticsearch (or: clickhouse, bigquery)
// WORKFLOW_PROVIDER=elastic       (or: temporal, n8n, webhook)
// EMBEDDING_PROVIDER=openai       (or: cohere, huggingface, local)
```

### 1.4 Hackathon Mode vs Production Mode

```
HACKATHON MODE (for Elasticsearch Hackathon):
├── Search: Elasticsearch (required by hackathon rules)
├── Analytics: ES|QL (required by hackathon rules)
├── Workflows: Elastic Workflows (required by hackathon rules)
├── LLM: OpenAI / Anthropic (best quality)
└── Embedding: OpenAI text-embedding-3-small

PRODUCTION MODE (startup evolution):
├── Search: Any provider (customer choice)
├── Analytics: ClickHouse / BigQuery (cost-effective at scale)
├── Workflows: Temporal (production-grade orchestration)
├── LLM: Multi-provider with fallback chain
└── Embedding: Self-hosted for cost control
```

---

## 2. ANTI-HALLUCINATION PIPELINE (THE TRUST ENGINE)

### 2.1 The Problem

AI agents hallucinate. In incident response, a hallucinated root cause wastes hours and destroys trust. OpsGuardian MUST be trustworthy.

### 2.2 Five-Layer Anti-Hallucination Architecture

```mermaid
flowchart TD
    A[Raw AI Output] --> B[Layer 1: Grounding Gate]
    B --> C[Layer 2: Evidence Verification]
    C --> D[Layer 3: Confidence Scoring]
    D --> E[Layer 4: Citation Mapping]
    E --> F[Layer 5: Human Override Loop]
    F --> G[Verified Output to User]
    
    B -->|Fails grounding| X[Reject + Fallback]
    C -->|No evidence| X
    D -->|Low confidence| Y[Flag as Uncertain]
    
    style B fill:#f66,stroke:#333,stroke-width:2px
    style C fill:#fa0,stroke:#333,stroke-width:2px
    style D fill:#ff0,stroke:#333,stroke-width:2px
    style E fill:#6f6,stroke:#333,stroke-width:2px
    style F fill:#6cf,stroke:#333,stroke-width:2px
```

### 2.3 Layer-by-Layer Specification

#### Layer 1: Grounding Gate
Every AI claim must be traceable to source data.

```typescript
interface GroundingGate {
  // Verify that every claim in AI output maps to actual indexed data
  verify(
    aiOutput: string, 
    sourceDocuments: Document[]
  ): Promise<GroundingResult>;
}

interface GroundingResult {
  isGrounded: boolean;
  groundedClaims: GroundedClaim[];  // Claims with source evidence
  ungroundedClaims: string[];        // Claims without evidence (REJECTED)
  groundingScore: number;            // 0-1, percentage grounded
}
```

**How it works:**
1. Parse AI output into individual claims using structured extraction
2. For each claim, search source documents for supporting evidence
3. If claim has no evidence → strip it from output
4. If grounding score < 0.7 → reject entire output, use fallback

#### Layer 2: Evidence Verification
Cross-reference AI claims against actual telemetry data.

```typescript
interface EvidenceVerifier {
  // Cross-check AI hypothesis against real metrics/logs
  verify(
    hypothesis: Hypothesis,
    timeRange: TimeRange,
    searchProvider: ISearchProvider,
    analyticsProvider: IAnalyticsProvider
  ): Promise<EvidenceResult>;
}

interface EvidenceResult {
  isVerified: boolean;
  supportingEvents: Event[];         // Actual events that support claim
  contradictingEvents: Event[];      // Events that contradict claim
  evidenceStrength: number;          // 0-1
  verificationQuery: string;         // The ES|QL/search query used
}
```

**How it works:**
1. AI suggests "root cause: config change at 14:23"
2. System queries ES|QL: "Find all events around 14:23 matching config changes"
3. If matching events found → evidence confirmed
4. If contradicting events found → hypothesis downranked
5. Evidence strength calculated from hit count and relevance

#### Layer 3: Confidence Scoring
Multi-signal confidence that shows UNCERTAINTY honestly.

```typescript
interface ConfidenceScorer {
  calculate(
    hypothesis: Hypothesis,
    grounding: GroundingResult,
    evidence: EvidenceResult,
    historicalMatch: HistoricalMatch | null,
    signalCount: number
  ): ConfidenceScore;
}

interface ConfidenceScore {
  overall: number;          // 0-100
  breakdown: {
    groundingConfidence: number;      // How well grounded in data
    evidenceConfidence: number;       // How strong the evidence
    historicalConfidence: number;     // Similar past incident match
    signalDensity: number;            // How many corroborating signals
    temporalCoherence: number;        // Do timestamps make causal sense
  };
  level: 'high' | 'medium' | 'low' | 'uncertain';
  explanation: string;       // Human-readable confidence explanation
}
```

**Scoring Formula:**
```
confidence = (
  0.25 * groundingConfidence +
  0.25 * evidenceConfidence +
  0.20 * historicalConfidence +
  0.15 * signalDensity +
  0.15 * temporalCoherence
)

if confidence < 30: level = 'uncertain' (show warning)
if confidence 30-60: level = 'low' (show caution)
if confidence 60-85: level = 'medium' (show normally)
if confidence > 85: level = 'high' (show with emphasis)
```

#### Layer 4: Citation Mapping
Every AI output links back to source evidence.

```typescript
interface CitationMapper {
  map(
    aiOutput: string,
    sourceDocuments: Document[],
    events: Event[]
  ): CitedOutput;
}

interface CitedOutput {
  text: string;
  citations: Citation[];
  uncitedSections: string[];    // Sections without citations (flagged)
}

interface Citation {
  claim: string;
  sourceType: 'log' | 'metric' | 'alert' | 'historical' | 'config';
  sourceId: string;
  sourceTimestamp: string;
  relevanceScore: number;
  snippet: string;              // Actual source text
}
```

**How it works:**
- Every sentence in the insight card has clickable citations
- Users can verify: "The AI said X → here's the actual log entry"
- Uncited claims are visually flagged as "AI inference (unverified)"

#### Layer 5: Human Override Loop
Users can correct, confirm, or reject AI conclusions.

```typescript
interface HumanOverride {
  confirm(hypothesisId: string, userId: string): Promise<void>;
  reject(hypothesisId: string, userId: string, reason: string): Promise<void>;
  correct(hypothesisId: string, userId: string, correction: Correction): Promise<void>;
  
  // Feedback improves future analysis
  getFeedbackStats(): Promise<FeedbackStats>;
}
```

### 2.4 Anti-Hallucination UI Signals

| UI Element | Purpose |
|-----------|---------|
| **Confidence Gauge** (colored) | Shows overall confidence: green/yellow/red |
| **Citation Links** | Every claim links to source evidence |
| **Evidence Panel** | Shows supporting logs/metrics/events |
| **Uncertainty Badges** | Flags low-confidence sections |
| **Verification Status** | "Verified ✓" / "Unverified ⚠" / "Contradicted ✗" |
| **Reasoning Steps** | Transparent agent decision log |
| **Human Override Buttons** | Confirm / Reject / Correct |

### 2.5 Structured Output Enforcement

Instead of free-text AI responses, use **structured output schemas** to prevent hallucination:

```typescript
// Force AI to output structured JSON matching this schema
const HypothesisSchema = {
  type: "object",
  properties: {
    rootCause: { type: "string", description: "Single root cause statement" },
    affectedServices: { 
      type: "array", 
      items: { type: "string" },
      description: "Services that ACTUALLY appear in the event data" 
    },
    timeline: {
      type: "array",
      items: {
        type: "object",
        properties: {
          timestamp: { type: "string" },
          event: { type: "string" },
          eventId: { type: "string", description: "ID of actual event in index" }
        },
        required: ["timestamp", "event", "eventId"]
      }
    },
    confidence: { type: "number", minimum: 0, maximum: 100 },
    evidence: {
      type: "array",
      items: { type: "string", description: "Event IDs supporting this hypothesis" }
    },
    uncertainties: {
      type: "array", 
      items: { type: "string" },
      description: "What the AI is NOT sure about"
    }
  },
  required: ["rootCause", "affectedServices", "timeline", "confidence", "evidence", "uncertainties"]
};
```

**Key Anti-Hallucination Rules in Prompts:**
1. "Only reference services that appear in the provided event data"
2. "Every timeline entry must reference an actual event ID"
3. "List your uncertainties explicitly"
4. "If confidence is below 50, state that clearly"
5. "Never fabricate event IDs or timestamps"

---

## 3. STARTUP-GRADE SCALABLE ARCHITECTURE

### 3.1 Clean Architecture Layers

```mermaid
flowchart TD
    subgraph Presentation
        A1[Next.js Pages]
        A2[React Components]
        A3[Real-time WebSocket]
    end
    
    subgraph Application
        B1[Incident Analysis Service]
        B2[Agent Orchestration Service]
        B3[Demo Mode Service]
        B4[Notification Service]
    end
    
    subgraph Domain
        C1[Incident Entity]
        C2[Event Entity]
        C3[Hypothesis Entity]
        C4[Evidence Entity]
        C5[Confidence Value Object]
    end
    
    subgraph Infrastructure
        D1[Provider Registry]
        D2[Search Adapters]
        D3[LLM Adapters]
        D4[Analytics Adapters]
        D5[Workflow Adapters]
        D6[Embedding Adapters]
    end
    
    subgraph Anti-Hallucination
        E1[Grounding Gate]
        E2[Evidence Verifier]
        E3[Confidence Scorer]
        E4[Citation Mapper]
        E5[Human Override]
    end
    
    A1 --> B1
    A2 --> B1
    B1 --> C1
    B2 --> D1
    B1 --> E1
    D1 --> D2
    D1 --> D3
    D1 --> D4
    D1 --> D5
    
    style Domain fill:#ffe0b2
    style Anti-Hallucination fill:#ffcdd2
```

### 3.2 Event-Driven Core

```typescript
// Event Bus — Decouples everything for scale
interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe(eventType: string, handler: EventHandler): void;
}

// Domain Events
type DomainEvent = 
  | { type: 'INCIDENT_CREATED'; payload: Incident }
  | { type: 'EVENTS_INGESTED'; payload: Event[] }
  | { type: 'ANOMALY_DETECTED'; payload: Anomaly }
  | { type: 'HYPOTHESIS_GENERATED'; payload: Hypothesis }
  | { type: 'EVIDENCE_VERIFIED'; payload: EvidenceResult }
  | { type: 'CONFIDENCE_UPDATED'; payload: ConfidenceScore }
  | { type: 'ROOT_CAUSE_IDENTIFIED'; payload: RootCause }
  | { type: 'WORKFLOW_TRIGGERED'; payload: WorkflowResult }
  | { type: 'HUMAN_FEEDBACK'; payload: Feedback };
```

### 3.3 Agent Orchestration Pipeline

```mermaid
flowchart LR
    A[Event Ingestion] --> B[Anomaly Detection]
    B --> C[Signal Correlation]
    C --> D[Historical Retrieval]
    D --> E[Hypothesis Generation]
    E --> F[Anti-Hallucination Pipeline]
    F --> G{Confidence Check}
    G -->|High| H[Root Cause Card]
    G -->|Medium| I[Tentative Hypothesis + Flag]
    G -->|Low| J[Request More Data]
    J --> A
    H --> K[Workflow Trigger]
    I --> L[Human Review Queue]
    
    style F fill:#f66,stroke:#333,stroke-width:2px
```

---

## 4. ENHANCED FOLDER STRUCTURE

```
/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # Landing/dashboard
│   ├── dashboard/
│   │   └── page.tsx                  # Main incident dashboard
│   ├── incident/
│   │   └── [id]/page.tsx             # Incident detail view
│   ├── metrics/
│   │   └── page.tsx                  # MTTR/performance metrics
│   ├── settings/
│   │   └── page.tsx                  # Provider configuration
│   └── api/
│       ├── simulate/route.ts         # Incident simulation
│       ├── events/route.ts           # Event stream
│       ├── analyze/route.ts          # Agent analysis trigger
│       ├── search/route.ts           # Historical search
│       ├── remediate/route.ts        # Workflow trigger
│       └── health/route.ts           # Provider health check
│
├── components/                       # React Components
│   ├── dashboard/
│   │   ├── EventStream.tsx           # Live event log
│   │   ├── CausalTimeline.tsx        # Timeline visualization
│   │   ├── InsightCard.tsx           # Root cause card with citations
│   │   ├── ConfidenceGauge.tsx       # Confidence meter
│   │   ├── MTTRMetrics.tsx           # MTTR comparison
│   │   ├── AgentReasoningLog.tsx     # Agent decision transparency
│   │   ├── EvidencePanel.tsx         # Supporting evidence viewer
│   │   └── ServiceGraph.tsx          # Service dependency graph
│   ├── controls/
│   │   ├── IncidentSimulator.tsx     # Trigger simulation
│   │   ├── DemoModeToggle.tsx        # Live/Demo mode switch
│   │   └── ProviderSelector.tsx      # Provider swap UI
│   └── shared/
│       ├── CitationLink.tsx          # Clickable citation
│       ├── UncertaintyBadge.tsx      # Low-confidence flag
│       ├── VerificationStatus.tsx    # Verified/Unverified indicator
│       └── HumanOverrideBar.tsx      # Confirm/Reject/Correct
│
├── core/                             # Domain Layer (Business Logic)
│   ├── entities/
│   │   ├── incident.ts               # Incident entity
│   │   ├── event.ts                  # Event entity
│   │   ├── hypothesis.ts             # Hypothesis entity
│   │   └── evidence.ts               # Evidence entity
│   ├── value-objects/
│   │   ├── confidence-score.ts       # Confidence calculation
│   │   ├── citation.ts               # Citation value object
│   │   └── time-range.ts             # Time range helper
│   └── events/
│       ├── domain-events.ts          # Domain event types
│       └── event-bus.ts              # In-process event bus
│
├── services/                         # Application Services
│   ├── incident-analysis.service.ts  # Core analysis orchestration
│   ├── agent-orchestration.service.ts # Agent pipeline management
│   ├── demo-mode.service.ts          # Demo mode controller
│   └── notification.service.ts       # Alert/notification dispatch
│
├── providers/                        # Infrastructure - Provider Adapters
│   ├── registry.ts                   # Provider Registry
│   ├── interfaces/
│   │   ├── search.interface.ts       # ISearchProvider
│   │   ├── llm.interface.ts          # ILLMProvider
│   │   ├── analytics.interface.ts    # IAnalyticsProvider
│   │   ├── workflow.interface.ts     # IWorkflowProvider
│   │   ├── embedding.interface.ts    # IEmbeddingProvider
│   │   └── notification.interface.ts # INotificationProvider
│   ├── search/
│   │   ├── elasticsearch.adapter.ts  # Elasticsearch implementation
│   │   ├── opensearch.adapter.ts     # OpenSearch implementation
│   │   └── mock.adapter.ts           # Mock for testing/demo
│   ├── llm/
│   │   ├── openai.adapter.ts         # OpenAI implementation
│   │   ├── anthropic.adapter.ts      # Anthropic implementation  
│   │   ├── gemini.adapter.ts         # Google Gemini implementation
│   │   └── mock.adapter.ts           # Mock for testing/demo
│   ├── analytics/
│   │   ├── esql.adapter.ts           # ES|QL implementation
│   │   └── mock.adapter.ts           # Mock for testing/demo
│   ├── workflow/
│   │   ├── elastic-workflows.adapter.ts # Elastic Workflows
│   │   ├── webhook.adapter.ts        # Generic webhook
│   │   └── mock.adapter.ts           # Mock for testing/demo
│   └── embedding/
│       ├── openai.adapter.ts         # OpenAI embeddings
│       └── mock.adapter.ts           # Mock with pre-computed embeddings
│
├── anti-hallucination/               # Trust Engine
│   ├── grounding-gate.ts             # Layer 1: Grounding verification
│   ├── evidence-verifier.ts          # Layer 2: Evidence cross-check
│   ├── confidence-scorer.ts          # Layer 3: Multi-signal confidence
│   ├── citation-mapper.ts            # Layer 4: Citation generation
│   ├── human-override.ts             # Layer 5: Human feedback loop
│   └── pipeline.ts                   # Orchestrates all 5 layers
│
├── data/                             # Mock/Demo Data
│   ├── incidents.json                # Sample incidents
│   ├── events.json                   # Sample event sequences
│   ├── historical.json               # Historical incident database
│   ├── reasoning-steps.json          # Pre-computed reasoning
│   └── demo-sequence.json            # Deterministic demo replay
│
├── config/
│   ├── providers.config.ts           # Provider selection config
│   ├── anti-hallucination.config.ts  # Trust engine thresholds
│   └── demo-mode.config.ts           # Demo mode settings
│
├── lib/
│   ├── utils.ts                      # Shared utilities
│   ├── types.ts                      # Shared TypeScript types
│   └── constants.ts                  # App constants
│
├── public/
│   ├── architecture-diagram.png      # For Devpost
│   └── screenshots/                  # Demo screenshots
│
├── plans/
│   ├── MASTER_PLAN.md
│   └── ENHANCED_ARCHITECTURE.md      # This file
│
├── .env.local                        # Environment variables
├── .env.example                      # Example env file
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── LICENSE                           # MIT License
└── README.md                         # Product landing page README
```

---

## 5. CONFIGURATION-DRIVEN PROVIDER SWAPPING

### 5.1 Environment Configuration

```bash
# .env.local

# ========== PROVIDER SELECTION ==========
# Options: elasticsearch | opensearch | pinecone | weaviate | mock
SEARCH_PROVIDER=elasticsearch

# Options: openai | anthropic | gemini | ollama | mock
LLM_PROVIDER=openai

# Options: esql | clickhouse | mock
ANALYTICS_PROVIDER=esql

# Options: elastic | temporal | n8n | webhook | mock
WORKFLOW_PROVIDER=elastic

# Options: openai | cohere | huggingface | mock
EMBEDDING_PROVIDER=openai

# ========== ELASTICSEARCH CONFIG ==========
ELASTICSEARCH_URL=https://your-cluster.elastic.cloud
ELASTICSEARCH_API_KEY=your-api-key
ELASTICSEARCH_INDEX_PREFIX=opsguardian

# ========== LLM CONFIG ==========
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...

# ========== AGENT BUILDER CONFIG ==========
ELASTIC_AGENT_BUILDER_URL=https://your-agent-builder.elastic.cloud
ELASTIC_AGENT_ID=your-agent-id

# ========== ANTI-HALLUCINATION THRESHOLDS ==========
MIN_GROUNDING_SCORE=0.7
MIN_EVIDENCE_STRENGTH=0.5
MIN_CONFIDENCE_FOR_AUTO_ACTION=0.85
SHOW_UNCERTAINTY_BELOW=0.60

# ========== APP CONFIG ==========
DEMO_MODE=false
NODE_ENV=production
```

### 5.2 Provider Auto-Registration

```typescript
// config/providers.config.ts
export function registerProviders(registry: ProviderRegistry) {
  const searchProvider = process.env.SEARCH_PROVIDER || 'mock';
  const llmProvider = process.env.LLM_PROVIDER || 'mock';
  const analyticsProvider = process.env.ANALYTICS_PROVIDER || 'mock';
  const workflowProvider = process.env.WORKFLOW_PROVIDER || 'mock';
  const embeddingProvider = process.env.EMBEDDING_PROVIDER || 'mock';

  // Register search provider
  switch (searchProvider) {
    case 'elasticsearch':
      registry.register('search', new ElasticsearchAdapter(config));
      break;
    case 'opensearch':
      registry.register('search', new OpenSearchAdapter(config));
      break;
    case 'mock':
    default:
      registry.register('search', new MockSearchAdapter());
  }

  // ... similar for all provider types

  // Fallback chain: if primary fails, try mock
  registry.setFallback('search', new MockSearchAdapter());
  registry.setFallback('llm', new MockLLMAdapter());
}
```

---

## 6. MULTI-HACKATHON REUSABILITY

### 6.1 What Changes Per Hackathon

| Component | Changes? | How |
|-----------|----------|-----|
| Provider interfaces | Never | Core abstractions are universal |
| Provider adapters | Add new ones | Implement interface for new sponsor |
| Domain entities | Rarely | Incident/Event model is extensible |
| Anti-hallucination | Never | Trust engine is domain-agnostic |
| UI components | Theme only | Colors/branding swap |
| Demo mode | Update data | New mock datasets per hackathon |
| Config | Update .env | Point to new provider credentials |

### 6.2 Hackathon Swap Playbook

```
To adapt for a new hackathon:
1. Create new adapter implementing sponsor's API → providers/search/new-sponsor.adapter.ts
2. Update .env → SEARCH_PROVIDER=new-sponsor
3. Load new demo data → data/new-hackathon-events.json
4. Update branding → tailwind.config.ts colors
5. Update README → New hackathon context
6. Done. Architecture stays identical.
```

---

## 7. STARTUP EVOLUTION PATH

### Phase 1: Hackathon MVP (NOW)
- Single-user incident analysis
- Mock + real Elasticsearch
- Demo mode for reliability
- 3 provider adapters

### Phase 2: Beta (Month 1-3)
- Multi-tenant architecture
- Real streaming ingestion (K8s, AWS, GCP)
- 5+ provider adapters
- User authentication
- Persistent learning from feedback

### Phase 3: Growth (Month 3-12)
- Multi-agent collaboration (parallel analysis)
- Autonomous remediation with approval flows
- Custom playbook builder
- Enterprise SSO
- API for third-party integration

### Phase 4: Scale (Year 1-2)
- Self-hosted enterprise edition
- Marketplace for community adapters
- Predictive incident prevention
- Cross-org anonymized intelligence sharing
- SOC2 / ISO27001 compliance

### Revenue Model
```
Free Tier: 5 incidents/month, single provider
Pro: $49/user/month, unlimited incidents, multi-provider
Enterprise: Custom pricing, self-hosted, SLA, dedicated support
Platform: Revenue share on marketplace adapters
```

---

## 8. IMPLEMENTATION PRIORITY FOR TODAY

Given the deadline is TODAY, here's the ruthless priority order:

### MUST BUILD (Demo Critical):
1. Provider interfaces + Elasticsearch adapter + Mock adapter
2. Anti-hallucination confidence scoring (simplified)
3. Agent pipeline: detect → correlate → hypothesize → verify
4. Dashboard UI with EventStream, Timeline, InsightCard, ConfidenceGauge
5. Demo mode with deterministic replay
6. MTTR metrics display

### SHOULD BUILD (Scoring Boost):
7. Citation links on InsightCard
8. Evidence panel
9. Agent reasoning log transparency
10. Provider selector UI (shows swappability)

### CAN SKIP (Post-Hackathon):
- Multiple search adapters beyond Elasticsearch + Mock
- Multiple LLM adapters beyond primary + Mock
- Human override loop
- Settings page
- Real-time WebSocket streaming

### The Rule: If it's not visible in the 45-second demo, it doesn't exist today.

---

## SUMMARY

This architecture gives you:
- ✅ **Provider swappable** — Any search/LLM/analytics/workflow provider via interface
- ✅ **Anti-hallucination** — 5-layer trust engine with grounding, evidence, confidence, citations, human override
- ✅ **Startup-grade** — Clean architecture, event-driven, horizontally scalable
- ✅ **Future-proof** — Plugin system for new providers, extensible domain model
- ✅ **Hackathon-winning** — Demo mode, mock fallbacks, deterministic replay
- ✅ **Multi-hackathon reusable** — Swap providers via config, update data, go

**The architecture IS the moat. The demo wins the hackathon. The platform wins the market.**
