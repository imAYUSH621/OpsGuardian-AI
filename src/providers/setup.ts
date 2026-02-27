// ==========================================
// OpsGuardian AI — Provider Setup
// Config-driven provider registration
// ==========================================

import { registry } from "./registry";
import {
    MockSearchProvider,
    MockLLMProvider,
    MockAnalyticsProvider,
    MockWorkflowProvider,
    MockEmbeddingProvider,
    MockNotificationProvider,
} from "./mock";

/**
 * Register all providers based on environment configuration.
 * Currently supports mock providers for demo/hackathon mode.
 * 
 * To add a real provider:
 * 1. Create an adapter implementing the interface (e.g., providers/elasticsearch/search.adapter.ts)
 * 2. Add a case in the switch below
 * 3. Update .env.local with the provider name
 */
export async function setupProviders(): Promise<void> {
    const searchProvider = process.env.SEARCH_PROVIDER || "mock";
    const llmProvider = process.env.LLM_PROVIDER || "mock";
    const analyticsProvider = process.env.ANALYTICS_PROVIDER || "mock";
    const workflowProvider = process.env.WORKFLOW_PROVIDER || "mock";
    const embeddingProvider = process.env.EMBEDDING_PROVIDER || "mock";

    // ===== Search Provider =====
    if (searchProvider === "elasticsearch" || searchProvider === "opensearch") {
        // Real Elasticsearch/OpenSearch adapters would be dynamically loaded here
        // For hackathon demo, fall back to mock if adapter not available
        console.log(`[Setup] ${searchProvider} adapter requested — using mock for demo`);
        registry.register("search", new MockSearchProvider());
    } else {
        registry.register("search", new MockSearchProvider());
    }

    // ===== LLM Provider =====
    if (llmProvider === "openai" || llmProvider === "anthropic" || llmProvider === "gemini") {
        console.log(`[Setup] ${llmProvider} adapter requested — using mock for demo`);
        registry.register("llm", new MockLLMProvider());
    } else {
        registry.register("llm", new MockLLMProvider());
    }

    // ===== Analytics Provider =====
    if (analyticsProvider === "esql") {
        console.log("[Setup] ES|QL adapter requested — using mock for demo");
        registry.register("analytics", new MockAnalyticsProvider());
    } else {
        registry.register("analytics", new MockAnalyticsProvider());
    }

    // ===== Workflow Provider =====
    if (workflowProvider === "elastic") {
        console.log("[Setup] Elastic Workflows adapter requested — using mock for demo");
        registry.register("workflow", new MockWorkflowProvider());
    } else {
        registry.register("workflow", new MockWorkflowProvider());
    }

    // ===== Embedding Provider =====
    if (embeddingProvider === "openai") {
        console.log("[Setup] OpenAI Embedding adapter requested — using mock for demo");
        registry.register("embedding", new MockEmbeddingProvider());
    } else {
        registry.register("embedding", new MockEmbeddingProvider());
    }

    // ===== Notification Provider (always mock for now) =====
    registry.register("notification", new MockNotificationProvider());

    // Set mock fallbacks for all provider types
    registry.setFallback("search", new MockSearchProvider());
    registry.setFallback("llm", new MockLLMProvider());
    registry.setFallback("analytics", new MockAnalyticsProvider());
    registry.setFallback("workflow", new MockWorkflowProvider());
    registry.setFallback("embedding", new MockEmbeddingProvider());
    registry.setFallback("notification", new MockNotificationProvider());

    // Initialize all providers
    await registry.initializeAll();

    console.log("[Setup] All providers registered:", registry.getProviderInfo());
}
