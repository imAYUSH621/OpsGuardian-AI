"use client";

import { Lightbulb, ShieldCheck, ShieldAlert, Clock, CheckCircle2, ExternalLink, AlertTriangle } from "lucide-react";
import type { Hypothesis, ConfidenceScore, RemediationAction, HistoricalIncident, DashboardState } from "@/lib/types";
import { cn, confidenceColor, formatTimestamp } from "@/lib/utils";

interface InsightCardProps {
    hypothesis: Hypothesis;
    confidence: ConfidenceScore | null;
    remediationActions: RemediationAction[];
    historicalMatch: HistoricalIncident | null;
    phase: DashboardState["phase"];
}

export function InsightCard({ hypothesis, confidence, remediationActions, historicalMatch, phase }: InsightCardProps) {
    const isVerified = hypothesis.verificationStatus === "verified";

    return (
        <div className={cn(
            "rounded-xl border overflow-hidden animate-scale-up transition-all duration-500",
            isVerified
                ? "border-emerald-500/40 bg-emerald-500/5"
                : "border-amber-500/40 bg-amber-500/5"
        )}>
            {/* Header */}
            <div className={cn(
                "px-4 py-3 border-b flex items-center justify-between",
                isVerified ? "border-emerald-500/30" : "border-amber-500/30"
            )}>
                <div className="flex items-center gap-2">
                    <Lightbulb className={cn("w-4 h-4", isVerified ? "text-emerald-400" : "text-amber-400")} />
                    <h3 className="text-sm font-semibold">Root Cause Analysis</h3>
                </div>
                <div className="flex items-center gap-2">
                    {isVerified ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Verified
                        </span>
                    ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" /> Unverified
                        </span>
                    )}
                    {confidence && (
                        <span className={cn("text-xs font-bold", confidenceColor(confidence.overall))}>
                            {confidence.overall}%
                        </span>
                    )}
                </div>
            </div>

            {/* Root Cause */}
            <div className="p-4 space-y-4">
                <div>
                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Root Cause</p>
                    <p className="text-sm text-foreground font-medium leading-relaxed">
                        {hypothesis.rootCause}
                    </p>
                </div>

                {/* Description */}
                <div>
                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Analysis</p>
                    <p className="text-xs text-foreground/80 leading-relaxed">
                        {hypothesis.description}
                    </p>
                </div>

                {/* Citations */}
                {hypothesis.citations.length > 0 && (
                    <div>
                        <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold">
                            Evidence ({hypothesis.citations.length} citations)
                        </p>
                        <div className="space-y-1.5">
                            {hypothesis.citations.map((citation, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-2 text-[11px] p-2 rounded-lg bg-secondary/30 border border-border"
                                >
                                    <ExternalLink className="w-3 h-3 mt-0.5 text-primary shrink-0" />
                                    <div>
                                        <span className="text-foreground/90">{citation.claim}</span>
                                        <div className="flex items-center gap-2 mt-0.5 text-muted-foreground">
                                            <span className="uppercase text-[9px] font-semibold">{citation.sourceType}</span>
                                            <span>•</span>
                                            <span className="font-mono">{citation.sourceId}</span>
                                            <span>•</span>
                                            <span>Relevance: {Math.round(citation.relevanceScore * 100)}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Uncertainties (Anti-Hallucination transparency) */}
                {hypothesis.uncertainties.length > 0 && (
                    <div>
                        <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                            AI Uncertainties
                        </p>
                        <ul className="space-y-1">
                            {hypothesis.uncertainties.map((u, i) => (
                                <li key={i} className="text-[11px] text-amber-400/80 flex items-start gap-1.5">
                                    <span className="text-amber-400 mt-0.5">⚠</span>
                                    {u}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Historical Match */}
                {historicalMatch && (
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                        <p className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Historical Match (Similarity: {Math.round(historicalMatch.similarity * 100)}%)
                        </p>
                        <p className="text-xs text-foreground/80">{historicalMatch.summary}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                            Resolution: {historicalMatch.resolution}
                        </p>
                    </div>
                )}

                {/* Remediation Actions */}
                {remediationActions.length > 0 && (
                    <div>
                        <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold">
                            Remediation Actions
                        </p>
                        <div className="space-y-1.5">
                            {remediationActions.map((action) => (
                                <div
                                    key={action.id}
                                    className="flex items-center gap-2 text-xs p-2 rounded-lg bg-secondary/30 border border-border"
                                >
                                    <CheckCircle2
                                        className={cn(
                                            "w-3.5 h-3.5 shrink-0",
                                            action.status === "completed"
                                                ? "text-emerald-400"
                                                : action.status === "executing"
                                                    ? "text-amber-400 animate-spin"
                                                    : "text-muted-foreground"
                                        )}
                                    />
                                    <div className="flex-1">
                                        <span className="text-foreground/90">{action.description}</span>
                                        {action.result && (
                                            <p className="text-[10px] text-muted-foreground mt-0.5">{action.result}</p>
                                        )}
                                    </div>
                                    <span
                                        className={cn(
                                            "text-[9px] px-1.5 py-0.5 rounded font-medium uppercase",
                                            action.status === "completed"
                                                ? "bg-emerald-500/20 text-emerald-400"
                                                : "bg-amber-500/20 text-amber-400"
                                        )}
                                    >
                                        {action.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
