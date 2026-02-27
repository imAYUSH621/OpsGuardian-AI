"use client";

import { Brain, TrendingUp } from "lucide-react";
import type { ConfidenceScore, DashboardState } from "@/lib/types";
import { cn, confidenceColor, confidenceLevel } from "@/lib/utils";

interface ConfidenceGaugeProps {
    confidence: ConfidenceScore | null;
    phase: DashboardState["phase"];
}

export function ConfidenceGauge({ confidence, phase }: ConfidenceGaugeProps) {
    const score = confidence?.overall ?? 0;
    const level = confidenceLevel(score);
    const isActive = phase !== "idle";

    const gaugeColor = {
        high: "stroke-emerald-400",
        medium: "stroke-amber-400",
        low: "stroke-orange-400",
        uncertain: "stroke-red-400",
    }[level];

    const bgGlow = {
        high: "confidence-high",
        medium: "confidence-medium",
        low: "confidence-low",
        uncertain: "confidence-low",
    }[level];

    // SVG circle math
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
        <div className={cn(
            "rounded-xl border border-border bg-card overflow-hidden",
            isActive && score > 0 && bgGlow
        )}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-semibold">AI Confidence</h3>
            </div>

            <div className="p-4 flex flex-col items-center">
                {!isActive ? (
                    <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                        Waiting for analysis...
                    </div>
                ) : (
                    <>
                        {/* Circular Gauge */}
                        <div className="relative w-[140px] h-[140px]">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                {/* Background circle */}
                                <circle
                                    cx="60" cy="60" r={radius}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="8"
                                    className="text-secondary"
                                />
                                {/* Progress circle */}
                                <circle
                                    cx="60" cy="60" r={radius}
                                    fill="none"
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    className={cn(gaugeColor, "transition-all duration-1000 ease-out")}
                                    strokeDasharray={circumference}
                                    strokeDashoffset={offset}
                                />
                            </svg>
                            {/* Center text */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className={cn("text-3xl font-bold", confidenceColor(score))}>
                                    {score}
                                </span>
                                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                                    {level}
                                </span>
                            </div>
                        </div>

                        {/* Explanation */}
                        {confidence?.explanation && (
                            <p className="text-[11px] text-center text-muted-foreground mt-3 leading-relaxed px-2">
                                {confidence.explanation}
                            </p>
                        )}

                        {/* Breakdown */}
                        {confidence?.breakdown && (
                            <div className="w-full mt-4 space-y-2">
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Breakdown</p>
                                {Object.entries(confidence.breakdown).map(([key, value]) => (
                                    <div key={key} className="flex items-center gap-2">
                                        <span className="text-[10px] text-muted-foreground w-24 truncate capitalize">
                                            {key.replace(/([A-Z])/g, " $1").trim()}
                                        </span>
                                        <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-700",
                                                    (value as number) > 0.8
                                                        ? "bg-emerald-400"
                                                        : (value as number) > 0.5
                                                            ? "bg-amber-400"
                                                            : "bg-red-400"
                                                )}
                                                style={{ width: `${(value as number) * 100}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] text-muted-foreground w-8 text-right">
                                            {Math.round((value as number) * 100)}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
