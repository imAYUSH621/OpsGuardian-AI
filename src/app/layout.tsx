import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "OpsGuardian AI — Autonomous DevOps Sentinel",
    description:
        "Detect, Diagnose, and Defend Your Infrastructure in Real-Time. AI-powered incident intelligence built with Elasticsearch Agent Builder.",
    keywords: [
        "elasticsearch",
        "agent-builder",
        "devops",
        "incident-response",
        "ai-agent",
        "observability",
    ],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.className} antialiased min-h-screen bg-background`}>
                {children}
            </body>
        </html>
    );
}
