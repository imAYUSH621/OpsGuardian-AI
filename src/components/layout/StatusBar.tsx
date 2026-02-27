"use client";

import { Activity, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import type { DashboardState } from "@/lib/types";
import { cn, confidenceColor } from "@/lib/utils";

interface StatusBarProps {
    phase: DashboardState["phase"];
    phaseLabel: string;
    eventCount: number;
    confidence: number;
}

export function StatusBar({ phase, phaseLabel, eventCount, confidence }: StatusBarProps) {
    const isActive = phase !== "idle";
    const isResolved = phase === "resolved";

    return (
        <div
            className={cn(
                "border-b px-6 py-2 flex items-center justify-between text-sm transition-colors duration-500",
                isResolved
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : isActive
                        ? "bg-destructive/5 border-destructive/20 incident-active"
                        : "bg-card/30 border-border"
            )}
        >
            <div className="flex items-center gap-3">
                {isResolved ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : isActive ? (
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                ) : (
                    <Activity className="w-4 h-4 text-muted-foreground" />
                )}
                <span
                    className={cn(
                        "font-medium",
                        isResolved
                            ? "text-emerald-400"
                            : isActive
                                ? "text-amber-400"
                                : "text-muted-foreground"
                    )}
                >
                    {phaseLabel}
                </span>
            </div>

            <div className="flex items-center gap-6 text-xs text-muted-foreground">
                {isActive && (
                    <>
                        <div className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{eventCount} events</span>
                        </div>
                        {confidence > 0 && (
                            <div className="flex items-center gap-1.5">
                                <span>Confidence:</span>
                                <span className={cn("font-bold", confidenceColor(confidence))}>
                                    {confidence}%
                                </span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
