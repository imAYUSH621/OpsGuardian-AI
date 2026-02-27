"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { DashboardState } from "@/lib/types";
import { runDemoSequence, getInitialDashboardState, getMTTRComparison } from "@/services/agent-orchestration.service";
import { EventStream } from "@/components/dashboard/EventStream";
import { CausalTimeline } from "@/components/dashboard/CausalTimeline";
import { InsightCard } from "@/components/dashboard/InsightCard";
import { ConfidenceGauge } from "@/components/dashboard/ConfidenceGauge";
import { AgentReasoningLog } from "@/components/dashboard/AgentReasoningLog";
import { MTTRMetrics } from "@/components/dashboard/MTTRMetrics";
import { Header } from "@/components/layout/Header";
import { StatusBar } from "@/components/layout/StatusBar";
import { cn } from "@/lib/utils";

export default function Dashboard() {
    const [state, setState] = useState<DashboardState>(getInitialDashboardState());
    const [isRunning, setIsRunning] = useState(false);
    const stateRef = useRef(state);
    stateRef.current = state;

    const handleUpdate = useCallback((update: Partial<DashboardState>) => {
        setState((prev) => ({ ...prev, ...update }));
    }, []);

    const handleSimulate = useCallback(async () => {
        if (isRunning) return;
        setIsRunning(true);
        setState(getInitialDashboardState());

        try {
            await runDemoSequence(handleUpdate);
        } catch (error) {
            console.error("Simulation error:", error);
        } finally {
            setIsRunning(false);
        }
    }, [isRunning, handleUpdate]);

    const handleReset = useCallback(() => {
        setState(getInitialDashboardState());
        setIsRunning(false);
    }, []);

    const phaseLabel: Record<DashboardState["phase"], string> = {
        idle: "Ready",
        ingesting: "Ingesting Events...",
        analyzing: "Detecting Anomalies (ES|QL)...",
        correlating: "Correlating Signals (Search)...",
        hypothesizing: "Generating Root Cause (Reasoning)...",
        verifying: "Verifying Hypothesis (Anti-Hallucination)...",
        remediating: "Executing Remediation (Workflows)...",
        resolved: "Incident Resolved ✓",
    };

    const mttrData = getMTTRComparison();

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <Header
                onSimulate={handleSimulate}
                onReset={handleReset}
                isRunning={isRunning}
                phase={state.phase}
                demoMode={state.demoMode}
            />

            {/* Status Bar */}
            <StatusBar
                phase={state.phase}
                phaseLabel={phaseLabel[state.phase]}
                eventCount={state.events.length}
                confidence={state.confidence?.overall ?? 0}
            />

            {/* Main Dashboard Grid */}
            <main className="flex-1 p-4 grid grid-cols-12 gap-4 max-w-[1920px] mx-auto w-full">
                {/* Left Column: Event Stream */}
                <div className="col-span-12 lg:col-span-3 space-y-4">
                    <EventStream
                        events={state.events}
                        phase={state.phase}
                    />
                </div>

                {/* Center Column: Timeline + Insight */}
                <div className="col-span-12 lg:col-span-6 space-y-4">
                    {/* Causal Timeline */}
                    <CausalTimeline
                        events={state.events}
                        clusters={state.clusters}
                        hypothesis={state.hypothesis}
                        phase={state.phase}
                    />

                    {/* Root Cause Insight Card */}
                    {(state.phase === "hypothesizing" ||
                        state.phase === "verifying" ||
                        state.phase === "remediating" ||
                        state.phase === "resolved") &&
                        state.hypothesis && (
                            <InsightCard
                                hypothesis={state.hypothesis}
                                confidence={state.confidence}
                                remediationActions={state.remediationActions}
                                historicalMatch={state.historicalMatches[0] ?? null}
                                phase={state.phase}
                            />
                        )}

                    {/* MTTR Metrics */}
                    {state.phase === "resolved" && (
                        <MTTRMetrics data={mttrData} />
                    )}
                </div>

                {/* Right Column: Confidence + Agent Log */}
                <div className="col-span-12 lg:col-span-3 space-y-4">
                    {/* Confidence Gauge */}
                    <ConfidenceGauge
                        confidence={state.confidence}
                        phase={state.phase}
                    />

                    {/* Agent Reasoning Log */}
                    <AgentReasoningLog
                        steps={state.agentSteps}
                        phase={state.phase}
                    />
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-border px-6 py-3 text-center text-xs text-muted-foreground">
                <span>OpsGuardian AI — Built with </span>
                <span className="text-primary font-semibold">Elasticsearch Agent Builder</span>
                <span> | Search + ES|QL + Workflows | </span>
                <span className="text-muted-foreground/70">Anti-Hallucination Engine™</span>
            </footer>
        </div>
    );
}
