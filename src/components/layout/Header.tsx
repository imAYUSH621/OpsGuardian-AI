"use client";

import { Shield, Play, RotateCcw, Zap } from "lucide-react";
import type { DashboardState } from "@/lib/types";
import { cn } from "@/lib/utils";

interface HeaderProps {
    onSimulate: () => void;
    onReset: () => void;
    isRunning: boolean;
    phase: DashboardState["phase"];
    demoMode: boolean;
}

export function Header({ onSimulate, onReset, isRunning, phase, demoMode }: HeaderProps) {
    return (
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
            <div className="max-w-[1920px] mx-auto px-6 py-3 flex items-center justify-between">
                {/* Logo + Title */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">
                            OpsGuardian <span className="text-primary">AI</span>
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Autonomous DevOps Sentinel
                        </p>
                    </div>
                </div>

                {/* Center: Elastic Badge */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-border">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs text-muted-foreground">
                        Powered by <span className="text-foreground font-medium">Elasticsearch Agent Builder</span>
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-medium">
                        Search + ES|QL + Workflows
                    </span>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                    {demoMode && (
                        <span className="text-[10px] px-2 py-1 rounded bg-amber-500/20 text-amber-400 font-medium uppercase tracking-wider">
                            Demo Mode
                        </span>
                    )}

                    <button
                        onClick={onReset}
                        disabled={isRunning || phase === "idle"}
                        className={cn(
                            "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                            "bg-secondary hover:bg-secondary/80 text-foreground",
                            "disabled:opacity-40 disabled:cursor-not-allowed"
                        )}
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                        onClick={onSimulate}
                        disabled={isRunning}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                            isRunning
                                ? "bg-destructive/20 text-destructive animate-pulse"
                                : "bg-primary hover:bg-primary/90 text-primary-foreground",
                            "disabled:cursor-not-allowed"
                        )}
                    >
                        <Play className="w-4 h-4" />
                        {isRunning ? "Analyzing..." : "Simulate Incident"}
                    </button>
                </div>
            </div>
        </header>
    );
}
