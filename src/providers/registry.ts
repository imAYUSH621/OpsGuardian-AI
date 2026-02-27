// ==========================================
// OpsGuardian AI — Provider Registry
// Config-driven provider swapping engine
// ==========================================

import type { ProviderType, ProviderHealth } from "@/lib/types";
import type {
    ISearchProvider,
    ILLMProvider,
    IAnalyticsProvider,
    IWorkflowProvider,
    IEmbeddingProvider,
    INotificationProvider,
} from "./interfaces";

type AnyProvider =
    | ISearchProvider
    | ILLMProvider
    | IAnalyticsProvider
    | IWorkflowProvider
    | IEmbeddingProvider
    | INotificationProvider;

class ProviderRegistry {
    private providers: Map<ProviderType, AnyProvider> = new Map();
    private fallbacks: Map<ProviderType, AnyProvider> = new Map();
    private initialized = false;

    register(type: ProviderType, provider: AnyProvider): void {
        this.providers.set(type, provider);
    }

    setFallback(type: ProviderType, fallback: AnyProvider): void {
        this.fallbacks.set(type, fallback);
    }

    get<T extends AnyProvider>(type: ProviderType): T {
        const provider = this.providers.get(type);
        if (!provider) {
            const fallback = this.fallbacks.get(type);
            if (!fallback) {
                throw new Error(
                    `No provider registered for type: ${type}. Register a provider or set a fallback.`
                );
            }
            console.warn(
                `[ProviderRegistry] Primary provider for ${type} not found, using fallback: ${fallback.name}`
            );
            return fallback as T;
        }
        return provider as T;
    }

    swap(type: ProviderType, newProvider: AnyProvider): void {
        const old = this.providers.get(type);
        this.providers.set(type, newProvider);
        console.log(
            `[ProviderRegistry] Swapped ${type} provider: ${old?.name ?? "none"} → ${newProvider.name}`
        );
    }

    async initializeAll(): Promise<void> {
        if (this.initialized) return;

        const allProviders = [
            ...Array.from(this.providers.entries()),
            ...Array.from(this.fallbacks.entries()),
        ];

        for (const [type, provider] of allProviders) {
            try {
                await provider.initialize();
                console.log(
                    `[ProviderRegistry] Initialized ${type}: ${provider.name}`
                );
            } catch (error) {
                console.error(
                    `[ProviderRegistry] Failed to initialize ${type}: ${provider.name}`,
                    error
                );
            }
        }

        this.initialized = true;
    }

    async healthCheckAll(): Promise<Record<string, ProviderHealth>> {
        const results: Record<string, ProviderHealth> = {};

        for (const [type, provider] of this.providers.entries()) {
            try {
                results[type] = await provider.healthCheck();
            } catch (error) {
                results[type] = {
                    name: provider.name,
                    status: "unhealthy",
                    latencyMs: 0,
                    message: error instanceof Error ? error.message : "Unknown error",
                };
            }
        }

        return results;
    }

    getRegisteredTypes(): ProviderType[] {
        return Array.from(this.providers.keys());
    }

    getProviderInfo(): { type: ProviderType; name: string }[] {
        return Array.from(this.providers.entries()).map(([type, provider]) => ({
            type,
            name: provider.name,
        }));
    }
}

// Singleton instance
export const registry = new ProviderRegistry();
export default registry;
