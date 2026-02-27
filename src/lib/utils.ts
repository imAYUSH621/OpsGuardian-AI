import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatTimestamp(date: Date | string): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    });
}

export function formatDuration(seconds: number): string {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

export function severityColor(severity: string): string {
    switch (severity) {
        case "critical":
            return "text-red-500 bg-red-500/10 border-red-500/30";
        case "high":
            return "text-orange-500 bg-orange-500/10 border-orange-500/30";
        case "medium":
            return "text-amber-500 bg-amber-500/10 border-amber-500/30";
        case "low":
            return "text-green-500 bg-green-500/10 border-green-500/30";
        default:
            return "text-gray-500 bg-gray-500/10 border-gray-500/30";
    }
}

export function confidenceLevel(score: number): "high" | "medium" | "low" | "uncertain" {
    if (score >= 85) return "high";
    if (score >= 60) return "medium";
    if (score >= 30) return "low";
    return "uncertain";
}

export function confidenceColor(score: number): string {
    const level = confidenceLevel(score);
    switch (level) {
        case "high":
            return "text-emerald-400";
        case "medium":
            return "text-amber-400";
        case "low":
            return "text-orange-400";
        case "uncertain":
            return "text-red-400";
    }
}

export function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
