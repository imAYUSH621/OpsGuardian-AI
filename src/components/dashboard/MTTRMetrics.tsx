"use client";

import { TrendingDown, Clock, Zap, DollarSign } from "lucide-react";
import { cn, formatDuration } from "@/lib/utils";

interface MTTRData {
    before: number;
    after: number;
    improvement: number;
    historicalIncidents: {
        date: string;
        mttr: number;
        withAgent: boolean;
    }[];
}

interface MTTRMetricsProps {
    data: MTTRData;
}

export function MTTRMetrics({ data }: MTTRMetricsProps) {
    const costPerMinute = 150; // $150/min downtime (industry avg)
    const savedMinutes = (data.before - data.after) / 60;
    const savedCost = Math.round(savedMinutes * costPerMinute);

    return (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 overflow-hidden animate-scale-up">
            {/* Header */}
            <div className="px-4 py-3 border-b border-emerald-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-semibold">Impact Metrics — MTTR Reduction</h3>
                </div>
                <span className="text-xs font-bold text-emerald-400">
                    {data.improvement}% Faster
                </span>
            </div>

            <div className="p-4">
                {/* Big Numbers */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    {/* Before */}
                    <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Before (Manual)</p>
                        <p className="text-2xl font-bold text-red-400">{formatDuration(data.before)}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Average MTTR</p>
                    </div>

                    {/* Arrow */}
                    <div className="flex items-center justify-center">
                        <div className="flex flex-col items-center">
                            <Zap className="w-8 h-8 text-emerald-400 mb-1" />
                            <span className="text-2xl font-black text-emerald-400">{data.improvement}%</span>
                            <span className="text-[10px] text-emerald-400/80 uppercase tracking-wider">Faster</span>
                        </div>
                    </div>

                    {/* After */}
                    <div className="text-center p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">With OpsGuardian</p>
                        <p className="text-2xl font-bold text-emerald-400">{formatDuration(data.after)}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">AI-Powered MTTR</p>
                    </div>
                </div>

                {/* Cost Savings */}
                <div className="p-3 rounded-lg bg-secondary/30 border border-border mb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs text-muted-foreground">Estimated cost savings per incident</span>
                        </div>
                        <span className="text-lg font-bold text-emerald-400">${savedCost.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                        Based on industry average downtime cost of ${costPerMinute}/minute
                    </p>
                </div>

                {/* Historical Trend */}
                <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">
                        Resolution Timeline
                    </p>
                    <div className="flex items-end gap-2 h-[60px]">
                        {data.historicalIncidents.map((incident, i) => {
                            const maxMTTR = Math.max(...data.historicalIncidents.map((d) => d.mttr));
                            const height = (incident.mttr / maxMTTR) * 100;
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div
                                        className={cn(
                                            "w-full rounded-t transition-all duration-700",
                                            incident.withAgent
                                                ? "bg-emerald-400"
                                                : "bg-red-400/60"
                                        )}
                                        style={{ height: `${height}%`, minHeight: "4px" }}
                                    />
                                    <span className="text-[8px] text-muted-foreground">
                                        {incident.date.split("-").slice(1).join("/")}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex items-center justify-center gap-4 mt-2">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-red-400/60" />
                            <span className="text-[9px] text-muted-foreground">Manual</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span className="text-[9px] text-muted-foreground">OpsGuardian AI</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
