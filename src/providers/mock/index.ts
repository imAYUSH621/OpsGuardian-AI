// ==========================================
// OpsGuardian AI — Mock Provider Adapters
// For demo mode and testing — fully deterministic
// ==========================================

import type {
    SearchQuery,
    SearchResult,
    HybridWeights,
    LLMOptions,
    LLMResponse,
    StructuredResponse,
    AnalyticsResult,
    AggregationParams,
    AggregationResult,
    AnomalyParams,
    AnomalyResult,
    WorkflowResult,
    WorkflowStatus,
    NotificationMessage,
    ProviderHealth,
} from "@/lib/types";
import type {
    ISearchProvider,
    ILLMProvider,
    IAnalyticsProvider,
    IWorkflowProvider,
    IEmbeddingProvider,
    INotificationProvider,
} from "../interfaces";
import { delay } from "@/lib/utils";
import {
    demoEvents,
    demoHypothesis,
    demoHistoricalMatch,
    demoClusters,
} from "@/data/demo-sequence";

// ===== Mock Search Provider =====
export class MockSearchProvider implements ISearchProvider {
    name = "mock-search";

    async initialize(): Promise<void> { }

    async index(): Promise<void> {
        await delay(50);
    }

    async search(indexName: string, query: SearchQuery): Promise<SearchResult[]> {
        await delay(200);
        return demoEvents
            .filter(
                (e) =>
                    e.message.toLowerCase().includes((query.query || "").toLowerCase()) ||
                    e.service.includes((query.query || "").toLowerCase())
            )
            .slice(0, query.size || 10)
            .map((e) => ({
                id: e.id,
                score: e.anomalyScore,
                source: e as unknown as Record<string, unknown>,
            }));
    }

    async vectorSearch(
        indexName: string,
        embedding: number[],
        topK: number
    ): Promise<SearchResult[]> {
        await delay(300);
        return [
            {
                id: demoHistoricalMatch.id,
                score: demoHistoricalMatch.similarity,
                source: demoHistoricalMatch as unknown as Record<string, unknown>,
            },
        ];
    }

    async hybridSearch(
        indexName: string,
        query: string,
        embedding: number[],
        weights: HybridWeights
    ): Promise<SearchResult[]> {
        await delay(250);
        const textResults = await this.search(indexName, { query });
        const vectorResults = await this.vectorSearch(indexName, embedding, 5);
        return [...textResults, ...vectorResults].slice(0, 10);
    }

    async delete(): Promise<void> {
        await delay(50);
    }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 12 };
    }
}

// ===== Mock LLM Provider =====
export class MockLLMProvider implements ILLMProvider {
    name = "mock-llm";

    async initialize(): Promise<void> { }

    async complete(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
        await delay(800);
        // Return deterministic responses based on prompt content
        if (prompt.includes("root cause") || prompt.includes("hypothesis")) {
            return {
                content: demoHypothesis.description,
                tokenUsage: { prompt: 500, completion: 200, total: 700 },
            };
        }
        if (prompt.includes("remediat") || prompt.includes("fix")) {
            return {
                content:
                    "Recommended actions: 1) Rollback to v2.4.6, 2) Restore connection pool to 100, 3) Scale pods to 5, 4) Notify team",
                tokenUsage: { prompt: 400, completion: 100, total: 500 },
            };
        }
        return {
            content: "Analysis in progress...",
            tokenUsage: { prompt: 100, completion: 50, total: 150 },
        };
    }

    async *stream(prompt: string, options?: LLMOptions): AsyncIterable<string> {
        const response = await this.complete(prompt, options);
        const words = response.content.split(" ");
        for (const word of words) {
            await delay(50);
            yield word + " ";
        }
    }

    async structured<T>(
        prompt: string,
        schema: Record<string, unknown>,
        options?: LLMOptions
    ): Promise<StructuredResponse<T>> {
        await delay(1000);
        return {
            data: {
                rootCause: demoHypothesis.rootCause,
                confidence: demoHypothesis.confidence,
                affectedServices: demoHypothesis.affectedServices,
                timeline: demoHypothesis.timeline,
                evidence: demoHypothesis.supportingEventIds,
                uncertainties: demoHypothesis.uncertainties,
            } as unknown as T,
            raw: JSON.stringify(demoHypothesis),
        };
    }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 45 };
    }
}

// ===== Mock Analytics Provider (ES|QL) =====
export class MockAnalyticsProvider implements IAnalyticsProvider {
    name = "mock-esql";

    async initialize(): Promise<void> { }

    async query(query: string): Promise<AnalyticsResult> {
        await delay(200);
        if (query.includes("anomaly_score")) {
            return {
                columns: [
                    { name: "service", type: "keyword" },
                    { name: "count", type: "long" },
                ],
                rows: [
                    ["api-gateway", 4],
                    ["payment-service", 2],
                    ["auth-service", 1],
                    ["database-primary", 1],
                    ["order-service", 1],
                ],
                totalHits: 9,
            };
        }
        if (query.includes("deployment-pipeline")) {
            return {
                columns: [
                    { name: "timestamp", type: "date" },
                    { name: "message", type: "text" },
                    { name: "type", type: "keyword" },
                ],
                rows: demoEvents
                    .filter((e) => e.service === "deployment-pipeline")
                    .map((e) => [e.timestamp, e.message, e.type]),
                totalHits: 2,
            };
        }
        if (query.includes("cluster-root")) {
            return {
                columns: [
                    { name: "is_config_change", type: "boolean" },
                    { name: "config_events", type: "long" },
                ],
                rows: [
                    [true, 1],
                    [false, 1],
                ],
                totalHits: 2,
            };
        }
        return { columns: [], rows: [], totalHits: 0 };
    }

    async aggregate(params: AggregationParams): Promise<AggregationResult> {
        await delay(150);
        return { value: demoEvents.length };
    }

    async detectAnomalies(params: AnomalyParams): Promise<AnomalyResult[]> {
        await delay(300);
        return demoEvents
            .filter((e) => e.anomalyScore > (params.threshold || 0.7))
            .map((e) => ({
                timestamp: e.timestamp,
                value: e.anomalyScore,
                expected: 0.2,
                anomalyScore: e.anomalyScore,
                isAnomaly: true,
            }));
    }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 8 };
    }
}

// ===== Mock Workflow Provider =====
export class MockWorkflowProvider implements IWorkflowProvider {
    name = "mock-workflow";

    async initialize(): Promise<void> { }

    async trigger(
        workflow: string,
        params: Record<string, unknown>
    ): Promise<WorkflowResult> {
        await delay(500);
        return {
            executionId: `exec-${Date.now()}`,
            status: "completed",
            message: `Workflow '${workflow}' executed successfully. ${params.action || "Action completed."
                }`,
        };
    }

    async status(executionId: string): Promise<WorkflowStatus> {
        return {
            executionId,
            status: "completed",
            steps: [
                { name: "validate", status: "completed" },
                { name: "execute", status: "completed" },
                { name: "verify", status: "completed" },
            ],
        };
    }

    async cancel(): Promise<void> { }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 15 };
    }
}

// ===== Mock Embedding Provider =====
export class MockEmbeddingProvider implements IEmbeddingProvider {
    name = "mock-embedding";
    dimensions = 384;

    async initialize(): Promise<void> { }

    async embed(text: string): Promise<number[]> {
        await delay(100);
        // Deterministic pseudo-embeddings based on text hash
        const hash = Array.from(text).reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0);
        return Array.from({ length: this.dimensions }, (_, i) =>
            Math.sin(hash * (i + 1) * 0.001)
        );
    }

    async embedBatch(texts: string[]): Promise<number[][]> {
        const results: number[][] = [];
        for (const text of texts) {
            results.push(await this.embed(text));
        }
        return results;
    }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 5 };
    }
}

// ===== Mock Notification Provider =====
export class MockNotificationProvider implements INotificationProvider {
    name = "mock-notification";

    async initialize(): Promise<void> { }

    async send(channel: string, message: NotificationMessage): Promise<void> {
        await delay(100);
        console.log(`[MockNotification] ${channel}: ${message.title} — ${message.body}`);
    }

    async healthCheck(): Promise<ProviderHealth> {
        return { name: this.name, status: "healthy", latencyMs: 3 };
    }
}
