// ==========================================
// OpsGuardian AI — Agent Orchestration Service
// Coordinates the detect → correlate → hypothesize → verify → remediate pipeline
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
    DashboardState,
} from "@/lib/types";
import { runAntiHallucinationPipeline } from "@/anti-hallucination/pipeline";
import {
    demoIncident,
    demoEvents,
    demoEventSequence,
    demoClusters,
    demoHypothesis,
    demoAgentSteps,
    demoRemediationActions,
    demoHistoricalMatch,
    demoConfidenceStages,
    demoMTTRComparison,
} from "@/data/demo-sequence";
import { delay, generateId } from "@/lib/utils";

export type PhaseCallback = (state: Partial<DashboardState>) => void;

// ===== Demo Mode Orchestration =====
// Replays deterministic sequence for reliable demo
export async function runDemoSequence(
    onUpdate: PhaseCallback
): Promise<void> {
    // Phase 1: IDLE → INGESTING
    onUpdate({
        phase: "ingesting",
        incident: { ...demoIncident, status: "active" },
        events: [],
        isAnalyzing: true,
    });

    // Stream events with delays
    const events: IncidentEvent[] = [];
    for (const demoEvent of demoEventSequence) {
        await delay(demoEvent.delayMs);
        events.push(demoEvent.event);
        onUpdate({
            events: [...events],
            phase: "ingesting",
        });
    }

    // Phase 2: ANALYZING (ES|QL anomaly detection)
    await delay(800);
    onUpdate({
        phase: "analyzing",
        agentSteps: [demoAgentSteps[0]],
    });

    // Phase 3: CORRELATING (signal correlation)
    await delay(1000);
    onUpdate({
        phase: "correlating",
        agentSteps: [demoAgentSteps[0], demoAgentSteps[1]],
        clusters: demoClusters,
        confidence: demoConfidenceStages[1],
    });

    // Phase 4: Historical search
    await delay(1200);
    onUpdate({
        phase: "correlating",
        agentSteps: [demoAgentSteps[0], demoAgentSteps[1], demoAgentSteps[2]],
        historicalMatches: [demoHistoricalMatch],
        confidence: demoConfidenceStages[2],
    });

    // Phase 5: HYPOTHESIZING (root cause generation)
    await delay(1500);
    onUpdate({
        phase: "hypothesizing",
        agentSteps: [
            demoAgentSteps[0],
            demoAgentSteps[1],
            demoAgentSteps[2],
            demoAgentSteps[3],
        ],
        hypothesis: demoHypothesis,
        confidence: demoConfidenceStages[3],
    });

    // Phase 6: VERIFYING (anti-hallucination)
    await delay(1000);
    const verificationResult = runAntiHallucinationPipeline(
        demoHypothesis,
        demoEvents,
        demoHistoricalMatch
    );
    onUpdate({
        phase: "verifying",
        agentSteps: [
            demoAgentSteps[0],
            demoAgentSteps[1],
            demoAgentSteps[2],
            demoAgentSteps[3],
            demoAgentSteps[4],
        ],
        confidence: demoConfidenceStages[4],
        hypothesis: {
            ...demoHypothesis,
            verificationStatus: verificationResult.isReliable
                ? "verified"
                : "unverified",
            citations: verificationResult.citations.length > 0
                ? verificationResult.citations
                : demoHypothesis.citations,
        },
    });

    // Phase 7: REMEDIATING (workflow execution)
    await delay(800);
    onUpdate({
        phase: "remediating",
        agentSteps: demoAgentSteps,
        remediationActions: demoRemediationActions,
    });

    // Phase 8: RESOLVED
    await delay(1000);
    onUpdate({
        phase: "resolved",
        incident: {
            ...demoIncident,
            status: "resolved",
            rootCause: demoHypothesis.rootCause,
            resolvedTime: new Date().toISOString(),
            mttrSeconds: demoMTTRComparison.after,
        },
        isAnalyzing: false,
    });
}

// ===== Live Mode Orchestration =====
// Uses real providers for actual incident analysis
export async function runLiveAnalysis(
    incident: Incident,
    events: IncidentEvent[],
    onUpdate: PhaseCallback
): Promise<void> {
    // This would use real providers via the registry
    // For now, delegates to demo mode as fallback
    console.log("[AgentOrchestration] Live mode - falling back to demo sequence");
    await runDemoSequence(onUpdate);
}

// ===== Helper: Get MTTR Comparison Data =====
export function getMTTRComparison() {
    return demoMTTRComparison;
}

// ===== Helper: Get initial dashboard state =====
export function getInitialDashboardState(): DashboardState {
    return {
        incident: null,
        events: [],
        clusters: [],
        hypothesis: null,
        confidence: null,
        agentSteps: [],
        remediationActions: [],
        historicalMatches: [],
        demoMode: true,
        isAnalyzing: false,
        phase: "idle",
    };
}
