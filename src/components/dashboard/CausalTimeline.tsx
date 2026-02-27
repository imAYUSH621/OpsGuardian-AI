"use client";

import { Clock, GitBranch, AlertTriangle, ArrowRight } from "lucide-react";
import type { IncidentEvent, EventCluster, Hypothesis, DashboardState } from "@/lib/types";
import { cn, formatTimestamp, severityColor } from "@/lib/utils";

interface CausalTimelineProps {
    events: IncidentEvent[];
    clusters: EventCluster[];
    hypothesis: Hypothesis | null;
    phase: DashboardState["phase"];
}

export function CausalTimeline({ events, clusters, hypothesis, phase }: CausalTimelineProps) {
    const timelineEvents = hypothesis?.timeline || [];
    const showTimeline = phase !== "idle" && phase !== "ingesting";

    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold">Causal Timeline</h3>
                </div>
                {clusters.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                        {clusters.length} clusters identified
                    </span>
                )}
            </div>

            {/* Timeline Content */}
            <div className="p-4 min-h-[300px]">
                {phase === "idle" && (
                    <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
                        Timeline will appear during analysis
                    </div>
                )}

                {phase === "ingesting" && (
                    <div className="flex items-center justify-center h-[250px]">
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin mx-auto mb-3" />
                            <p className="text-sm text-amber-400 font-medium">Ingesting events...</p>
                            <p className="text-xs text-muted-foreground mt-1">{events.length} events received</p>
                        </div>
                    </div>
                )}

                {/* Cluster View (during correlating phase) */}
                {(phase === "analyzing" || phase === "correlating") && clusters.length > 0 && (
                    <div className="space-y-3">
                        <p className="text-xs text-muted-foreground mb-2">Signal Clusters Identified:</p>
                        {clusters.map((cluster) => (
                            <div
                                key={cluster.id}
                                className={cn(
                                    "p-3 rounded-lg border animate-scale-up",
                                    cluster.relevanceScore > 0.9
                                        ? "border-red-500/40 bg-red-500/5"
                                        : cluster.relevanceScore > 0.7
                                            ? "border-amber-500/40 bg-amber-500/5"
                                            : "border-border bg-secondary/30"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        {cluster.service}
                                    </span>
                                    <span
                                        className={cn(
                                            "text-[10px] px-1.5 py-0.5 rounded font-bold",
                                            cluster.relevanceScore > 0.9
                                                ? "bg-red-500/20 text-red-400"
                                                : "bg-amber-500/20 text-amber-400"
                                        )}
                                    >
                                        Relevance: {Math.round(cluster.relevanceScore * 100)}%
                                    </span>
                                </div>
                                <p className="text-xs text-foreground/80">{cluster.summary}</p>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                    {cluster.eventIds.length} events
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Causal Timeline (during hypothesis/verify/remediate/resolved) */}
                {showTimeline && timelineEvents.length > 0 && (
                    <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

                        <div className="space-y-4">
                            {timelineEvents.map((entry, index) => (
                                <div
                                    key={entry.eventId}
                                    className="relative pl-10 animate-fade-in"
                                    style={{ animationDelay: `${index * 150}ms` }}
                                >
                                    {/* Timeline dot */}
                                    <div
                                        className={cn(
                                            "absolute left-2.5 w-3 h-3 rounded-full border-2",
                                            entry.type === "cause"
                                                ? "bg-red-500 border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                                                : entry.type === "effect"
                                                    ? "bg-amber-500 border-amber-400"
                                                    : entry.type === "symptom"
                                                        ? "bg-orange-500 border-orange-400"
                                                        : "bg-blue-500 border-blue-400"
                                        )}
                                    />

                                    {/* Event Card */}
                                    <div
                                        className={cn(
                                            "p-3 rounded-lg border",
                                            entry.type === "cause"
                                                ? "border-red-500/40 bg-red-500/10"
                                                : "border-border bg-secondary/20"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-[10px] text-muted-foreground">
                                                {formatTimestamp(entry.timestamp)}
                                            </span>
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                                {entry.service}
                                            </span>
                                            <span
                                                className={cn(
                                                    "text-[9px] px-1.5 py-0.5 rounded font-bold uppercase",
                                                    entry.type === "cause"
                                                        ? "bg-red-500/30 text-red-300"
                                                        : entry.type === "effect"
                                                            ? "bg-amber-500/30 text-amber-300"
                                                            : "bg-blue-500/30 text-blue-300"
                                                )}
                                            >
                                                {entry.type === "cause" ? "⚡ ROOT CAUSE" : entry.type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-foreground/90">{entry.event}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
