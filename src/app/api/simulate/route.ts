// ==========================================
// OpsGuardian AI — Simulation API
// Triggers incident simulation and agent analysis
// ==========================================

import { NextResponse } from "next/server";
import {
    demoIncident,
    demoEvents,
    demoAgentSteps,
    demoHypothesis,
    demoRemediationActions,
    demoHistoricalMatch,
    demoConfidenceStages,
    demoClusters,
    demoMTTRComparison,
} from "@/data/demo-sequence";
import { runAntiHallucinationPipeline } from "@/anti-hallucination/pipeline";

export async function POST() {
    try {
        // Run anti-hallucination pipeline on the hypothesis
        const verification = runAntiHallucinationPipeline(
            demoHypothesis,
            demoEvents,
            demoHistoricalMatch
        );

        return NextResponse.json({
            success: true,
            data: {
                incident: demoIncident,
                events: demoEvents,
                clusters: demoClusters,
                agentSteps: demoAgentSteps,
                hypothesis: {
                    ...demoHypothesis,
                    verificationStatus: verification.isReliable ? "verified" : "unverified",
                },
                remediationActions: demoRemediationActions,
                historicalMatch: demoHistoricalMatch,
                confidence: demoConfidenceStages[demoConfidenceStages.length - 1],
                mttrComparison: demoMTTRComparison,
                verification: {
                    isReliable: verification.isReliable,
                    groundingScore: verification.grounding.groundingScore,
                    evidenceStrength: verification.evidence.evidenceStrength,
                    warnings: verification.warnings,
                },
            },
        });
    } catch (error) {
        console.error("[SimulateAPI] Error:", error);
        return NextResponse.json(
            { success: false, error: "Simulation failed" },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({
        status: "ready",
        demoMode: true,
        providers: {
            search: process.env.SEARCH_PROVIDER || "mock",
            llm: process.env.LLM_PROVIDER || "mock",
            analytics: process.env.ANALYTICS_PROVIDER || "mock",
            workflow: process.env.WORKFLOW_PROVIDER || "mock",
        },
    });
}
