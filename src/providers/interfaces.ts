// ==========================================
// OpsGuardian AI — Provider Interfaces
// The Swap Engine: Every external dependency behind an interface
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

// ===== Search Provider Interface =====
export interface ISearchProvider {
    name: string;
    initialize(): Promise<void>;
    index(indexName: string, documents: Record<string, unknown>[]): Promise<void>;
    search(indexName: string, query: SearchQuery): Promise<SearchResult[]>;
    vectorSearch(
        indexName: string,
        embedding: number[],
        topK: number
    ): Promise<SearchResult[]>;
    hybridSearch(
        indexName: string,
        query: string,
        embedding: number[],
        weights: HybridWeights
    ): Promise<SearchResult[]>;
    delete(indexName: string, ids: string[]): Promise<void>;
    healthCheck(): Promise<ProviderHealth>;
}

// ===== LLM Provider Interface =====
export interface ILLMProvider {
    name: string;
    initialize(): Promise<void>;
    complete(prompt: string, options?: LLMOptions): Promise<LLMResponse>;
    stream(prompt: string, options?: LLMOptions): AsyncIterable<string>;
    structured<T>(
        prompt: string,
        schema: Record<string, unknown>,
        options?: LLMOptions
    ): Promise<StructuredResponse<T>>;
    healthCheck(): Promise<ProviderHealth>;
}

// ===== Analytics Provider Interface =====
export interface IAnalyticsProvider {
    name: string;
    initialize(): Promise<void>;
    query(query: string): Promise<AnalyticsResult>;
    aggregate(params: AggregationParams): Promise<AggregationResult>;
    detectAnomalies(params: AnomalyParams): Promise<AnomalyResult[]>;
    healthCheck(): Promise<ProviderHealth>;
}

// ===== Workflow Provider Interface =====
export interface IWorkflowProvider {
    name: string;
    initialize(): Promise<void>;
    trigger(
        workflow: string,
        params: Record<string, unknown>
    ): Promise<WorkflowResult>;
    status(executionId: string): Promise<WorkflowStatus>;
    cancel(executionId: string): Promise<void>;
    healthCheck(): Promise<ProviderHealth>;
}

// ===== Embedding Provider Interface =====
export interface IEmbeddingProvider {
    name: string;
    dimensions: number;
    initialize(): Promise<void>;
    embed(text: string): Promise<number[]>;
    embedBatch(texts: string[]): Promise<number[][]>;
    healthCheck(): Promise<ProviderHealth>;
}

// ===== Notification Provider Interface =====
export interface INotificationProvider {
    name: string;
    initialize(): Promise<void>;
    send(
        channel: string,
        message: NotificationMessage
    ): Promise<void>;
    healthCheck(): Promise<ProviderHealth>;
}
