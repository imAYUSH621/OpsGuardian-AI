"use client";

import { Bot, Search, Database, Cog, Brain, CheckCircle2, Loader2 } from "lucide-react";
import type { AgentStep, DashboardState } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AgentReasoningLogProps {
    steps: AgentStep[];
    phase: DashboardState["phase"];
}

const toolIcons: Record<string, React.ReactNode> = {
    esql: <Database className="w-3.5 h-3.5 text-cyan-400" />,
    search: <Search className="w-3.5 h-3.5 text-blue-400" />,
    workflow: <Cog className="w-3.5 h-3.5 text-purple-400" />,
    reasoning: <Brain className="w-3.5 h-3.5 text-amber-400" />,
};

const toolLabels: Record<string, string> = {
    esql: "ES|QL",
    search: "Search",
    workflow: "Workflows",
    reasoning: "Reasoning",
};

export function AgentReasoningLog({ steps, phase }: AgentReasoningLogProps) {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden h-[400px] flex flex-col">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-sm font-semibold">Agent Reasoning</h3>
                </div>
                {steps.length > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 font-medium">
                        {steps.length} steps
                    </span>
                )}
            </div>

            {/* Steps */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {phase === "idle" && (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        Agent steps will appear here
                    </div>
                )}

                {steps.map((step, index) => (
                    <div
                        key={step.id}
                        className="p-2.5 rounded-lg border border-border bg-secondary/20 animate-slide-in"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        {/* Step Header */}
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] w-5 h-5 rounded-full bg-secondary flex items-center justify-center font-bold text-muted-foreground">
                                    {step.step}
                                </span>
                                {toolIcons[step.tool]}
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    {toolLabels[step.tool] || step.tool}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-muted-foreground font-mono">
                                    {step.durationMs}ms
                                </span>
                                {step.status === "completed" ? (
                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                ) : (
                                    <Loader2 className="w-3 h-3 text-amber-400 animate-spin" />
                                )}
                            </div>
                        </div>

                        {/* Input */}
                        <div className="mb-1">
                            <span className="text-[9px] text-muted-foreground uppercase font-semibold">Input:</span>
                            <p className="text-[10px] text-foreground/60 font-mono leading-relaxed mt-0.5 break-all">
                                {step.input.length > 150 ? step.input.substring(0, 150) + "..." : step.input}
                            </p>
                        </div>

                        {/* Output */}
                        <div>
                            <span className="text-[9px] text-muted-foreground uppercase font-semibold">Output:</span>
                            <p className="text-[10px] text-foreground/80 leading-relaxed mt-0.5">
                                {step.output.length > 200 ? step.output.substring(0, 200) + "..." : step.output}
                            </p>
                        </div>
                    </div>
                ))}

                {phase !== "idle" && phase !== "resolved" && steps.length > 0 && (
                    <div className="flex items-center gap-2 p-2 text-amber-400">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="text-[11px]">Processing next step...</span>
                    </div>
                )}
            </div>
        </div>
    );
}
