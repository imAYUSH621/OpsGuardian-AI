"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, Info, AlertCircle, Cpu, Settings, Rocket } from "lucide-react";
import type { IncidentEvent, DashboardState } from "@/lib/types";
import { cn, formatTimestamp, severityColor } from "@/lib/utils";

interface EventStreamProps {
    events: IncidentEvent[];
    phase: DashboardState["phase"];
}

const typeIcons: Record<string, React.ReactNode> = {
    log: <Info className="w-3.5 h-3.5" />,
    metric: <Cpu className="w-3.5 h-3.5" />,
    alert: <AlertCircle className="w-3.5 h-3.5" />,
    deploy: <Rocket className="w-3.5 h-3.5" />,
    config: <Settings className="w-3.5 h-3.5" />,
};

export function EventStream({ events, phase }: EventStreamProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [events.length]);

    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden h-[600px] flex flex-col">
            {/* Header */}
            <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card/80">
                <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-semibold">Live Event Stream</h3>
                </div>
                <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-medium",
                    events.length > 0
                        ? "bg-red-500/20 text-red-400"
                        : "bg-muted text-muted-foreground"
                )}>
                    {events.length} events
                </span>
            </div>

            {/* Event List */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-1">
                {events.length === 0 && phase === "idle" && (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        <p>Click &quot;Simulate Incident&quot; to start</p>
                    </div>
                )}

                {events.map((event, index) => (
                    <div
                        key={event.id}
                        className={cn(
                            "log-entry px-3 py-2 rounded-lg border text-xs transition-all",
                            severityColor(event.severity),
                            event.anomalyScore > 0.9 && "alert-pulse"
                        )}
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        <div className="flex items-start gap-2">
                            <span className="mt-0.5 shrink-0">
                                {typeIcons[event.type] || <Info className="w-3.5 h-3.5" />}
                            </span>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="font-mono text-[10px] text-muted-foreground">
                                        {formatTimestamp(event.timestamp)}
                                    </span>
                                    <span className="font-semibold text-[10px] uppercase tracking-wider">
                                        {event.service}
                                    </span>
                                    {event.anomalyScore > 0.8 && (
                                        <span className="text-[9px] px-1 py-0.5 rounded bg-red-500/30 text-red-300 font-bold">
                                            ANOMALY {Math.round(event.anomalyScore * 100)}%
                                        </span>
                                    )}
                                </div>
                                <p className="text-foreground/90 break-words leading-relaxed">
                                    {event.message}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
