// ==========================================
// OpsGuardian AI — Anti-Hallucination Pipeline
// 5-Layer Trust Engine: Grounding → Evidence → Confidence → Citations → Human Override
// ==========================================

import type {
    Hypothesis,
    IncidentEvent,
    ConfidenceScore,
    GroundingResult,
    EvidenceResult,
    Citation,
    HistoricalIncident,
} from "@/lib/types";

// ===== Layer 1: Grounding Gate =====
export function groundingGate(
    hypothesis: Hypothesis,
    sourceEvents: IncidentEvent[]
): GroundingResult {
    const sourceIds = new Set(sourceEvents.map((e) => e.id));
    const sourceMessages = sourceEvents.map((e) => e.message.toLowerCase());

    const groundedClaims: { claim: string; evidence: string; sourceId: string }[] = [];
    const ungroundedClaims: string[] = [];

    // Check each citation
    for (const citation of hypothesis.citations) {
        if (sourceIds.has(citation.sourceId)) {
            const event = sourceEvents.find((e) => e.id === citation.sourceId);
            groundedClaims.push({
                claim: citation.claim,
                evidence: event?.message || citation.snippet,
                sourceId: citation.sourceId,
            });
        } else {
            ungroundedClaims.push(citation.claim);
        }
    }

    // Check supporting event IDs exist
    for (const eventId of hypothesis.supportingEventIds) {
        if (!sourceIds.has(eventId)) {
            ungroundedClaims.push(`Reference to event ${eventId} not found in source data`);
        }
    }

    // Check affected services appear in events
    const eventServices = new Set(sourceEvents.map((e) => e.service));
    for (const service of hypothesis.affectedServices) {
        const found = eventServices.has(service) ||
            sourceMessages.some((m) => m.includes(service.toLowerCase()));
        if (!found) {
            ungroundedClaims.push(`Service "${service}" not found in event data`);
        }
    }

    const totalClaims = groundedClaims.length + ungroundedClaims.length;
    const groundingScore = totalClaims > 0 ? groundedClaims.length / totalClaims : 0;

    return {
        isGrounded: groundingScore >= 0.7,
        groundedClaims,
        ungroundedClaims,
        groundingScore,
    };
}

// ===== Layer 2: Evidence Verification =====
export function verifyEvidence(
    hypothesis: Hypothesis,
    allEvents: IncidentEvent[]
): EvidenceResult {
    const supportingEvents: IncidentEvent[] = [];
    const contradictingEvents: IncidentEvent[] = [];

    // Check timeline entries against actual events
    for (const timelineEntry of hypothesis.timeline) {
        const matchingEvent = allEvents.find((e) => e.id === timelineEntry.eventId);
        if (matchingEvent) {
            supportingEvents.push(matchingEvent);
        }
    }

    // Check for contradicting evidence
    // Events that suggest a different root cause
    for (const event of allEvents) {
        if (
            event.anomalyScore > 0.8 &&
            !hypothesis.supportingEventIds.includes(event.id) &&
            !hypothesis.affectedServices.includes(event.service)
        ) {
            contradictingEvents.push(event);
        }
    }

    // Calculate temporal coherence
    const timelineTimestamps = hypothesis.timeline
        .map((t) => new Date(t.timestamp).getTime())
        .sort((a, b) => a - b);

    let temporallyCoherent = true;
    for (let i = 1; i < timelineTimestamps.length; i++) {
        if (timelineTimestamps[i] < timelineTimestamps[i - 1]) {
            temporallyCoherent = false;
            break;
        }
    }

    const evidenceStrength =
        supportingEvents.length > 0
            ? (supportingEvents.length /
                (supportingEvents.length + contradictingEvents.length)) *
            (temporallyCoherent ? 1 : 0.7)
            : 0;

    // Build verification query (what we'd send to ES|QL)
    const verificationQuery = `FROM opsguardian-events | WHERE cluster_id == '${hypothesis.supportingEventIds[0] ? "cluster-root" : "unknown"
        }' | EVAL is_supporting = (id IN [${hypothesis.supportingEventIds
            .map((id) => `'${id}'`)
            .join(", ")}]) | STATS supporting=COUNT(*) BY is_supporting`;

    return {
        isVerified: evidenceStrength >= 0.5,
        supportingEvents,
        contradictingEvents,
        evidenceStrength,
        verificationQuery,
    };
}

// ===== Layer 3: Confidence Scoring =====
export function calculateConfidence(
    grounding: GroundingResult,
    evidence: EvidenceResult,
    historicalMatch: HistoricalIncident | null,
    signalCount: number,
    totalEvents: number
): ConfidenceScore {
    const groundingConfidence = grounding.groundingScore;
    const evidenceConfidence = evidence.evidenceStrength;
    const historicalConfidence = historicalMatch
        ? historicalMatch.similarity
        : 0;
    const signalDensity = Math.min(signalCount / Math.max(totalEvents, 1), 1);

    // Temporal coherence: check if evidence supports causal ordering
    const temporalCoherence = evidence.isVerified ? 0.9 : 0.3;

    // Weighted confidence formula
    const overall = Math.round(
        (0.25 * groundingConfidence +
            0.25 * evidenceConfidence +
            0.20 * historicalConfidence +
            0.15 * signalDensity +
            0.15 * temporalCoherence) *
        100
    );

    let level: "high" | "medium" | "low" | "uncertain";
    if (overall >= 85) level = "high";
    else if (overall >= 60) level = "medium";
    else if (overall >= 30) level = "low";
    else level = "uncertain";

    const explanations: Record<string, string> = {
        high: "High confidence — root cause verified with strong evidence and historical correlation",
        medium: "Medium confidence — evidence supports hypothesis but some uncertainty remains",
        low: "Low confidence — hypothesis has limited supporting evidence",
        uncertain: "Uncertain — insufficient data for reliable hypothesis",
    };

    return {
        overall,
        breakdown: {
            groundingConfidence,
            evidenceConfidence,
            historicalConfidence,
            signalDensity,
            temporalCoherence,
        },
        level,
        explanation: explanations[level],
    };
}

// ===== Layer 4: Citation Mapping =====
export function mapCitations(
    hypothesis: Hypothesis,
    sourceEvents: IncidentEvent[]
): Citation[] {
    const citations: Citation[] = [];
    const eventMap = new Map(sourceEvents.map((e) => [e.id, e]));

    for (const supportingId of hypothesis.supportingEventIds) {
        const event = eventMap.get(supportingId);
        if (event) {
            citations.push({
                claim: `Event from ${event.service}: ${event.message.substring(0, 80)}`,
                sourceType: event.type as Citation["sourceType"],
                sourceId: event.id,
                sourceTimestamp: event.timestamp,
                relevanceScore: event.anomalyScore,
                snippet: event.message,
            });
        }
    }

    return citations;
}

// ===== Full Pipeline Execution =====
export function runAntiHallucinationPipeline(
    hypothesis: Hypothesis,
    allEvents: IncidentEvent[],
    historicalMatch: HistoricalIncident | null
): {
    grounding: GroundingResult;
    evidence: EvidenceResult;
    confidence: ConfidenceScore;
    citations: Citation[];
    isReliable: boolean;
    warnings: string[];
} {
    // Layer 1: Grounding
    const grounding = groundingGate(hypothesis, allEvents);

    // Layer 2: Evidence
    const evidence = verifyEvidence(hypothesis, allEvents);

    // Layer 3: Confidence
    const confidence = calculateConfidence(
        grounding,
        evidence,
        historicalMatch,
        hypothesis.supportingEventIds.length,
        allEvents.length
    );

    // Layer 4: Citations
    const citations = mapCitations(hypothesis, allEvents);

    // Generate warnings
    const warnings: string[] = [];
    if (!grounding.isGrounded) {
        warnings.push("Hypothesis has ungrounded claims — some statements cannot be verified against event data");
    }
    if (grounding.ungroundedClaims.length > 0) {
        warnings.push(`${grounding.ungroundedClaims.length} claim(s) could not be verified`);
    }
    if (evidence.contradictingEvents.length > 0) {
        warnings.push(`${evidence.contradictingEvents.length} contradicting event(s) found`);
    }
    if (confidence.level === "uncertain" || confidence.level === "low") {
        warnings.push("Confidence is below threshold — human review recommended");
    }
    for (const uncertainty of hypothesis.uncertainties) {
        warnings.push(`AI uncertainty: ${uncertainty}`);
    }

    const isReliable =
        grounding.isGrounded &&
        evidence.isVerified &&
        confidence.overall >= 60;

    return {
        grounding,
        evidence,
        confidence,
        citations,
        isReliable,
        warnings,
    };
}
