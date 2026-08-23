"""Deterministic tech-modernization scoring — no model hosting. modernization_score is
a weighted read of the technology's own health/security/reliability signals and
lifecycle state; a replacement is only recommended when the score is low AND a modern
peer in the same category was supplied by the caller."""

from app.models.schemas import RecommendationRequest, RecommendationResponse

MODERNIZATION_THRESHOLD = 0.6
DEPRECATED_PENALTY = 0.3
MODERN_BONUS = 0.1
# End-of-life is a harder signal than an internal "deprecated" flag: the vendor has
# stopped shipping security fixes. Graduated so a technology approaching EOL is scored
# down before the date passes, not on the day after.
EOL_PASSED_PENALTY = 0.3
EOL_APPROACHING_PENALTY = 0.15
EOL_APPROACHING_DAYS = 180


def _clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def _eol_penalty(days_to_eol: int | None) -> float:
    if days_to_eol is None:
        return 0.0
    if days_to_eol < 0:
        return EOL_PASSED_PENALTY
    if days_to_eol <= EOL_APPROACHING_DAYS:
        return EOL_APPROACHING_PENALTY
    return 0.0


def _modernization_score(request: RecommendationRequest) -> float:
    signal_avg = (
        (request.health_pct + request.security_rating + request.reliability_score) / 3 / 100
    )
    lifecycle_penalty = DEPRECATED_PENALTY if request.lifecycle_state == "Deprecated" else 0.0
    modern_bonus = MODERN_BONUS if request.is_modern else 0.0
    eol_penalty = _eol_penalty(request.days_to_eol)
    # The STRONGER of the two, not their sum: "deprecated internally" and "past vendor
    # EOL" are two readings of one concern, and summing them floors every retired
    # technology at zero, destroying the ranking the modernization queue depends on.
    # Taking the max still lets EOL penalise a technology nobody has flagged yet.
    viability_penalty = max(lifecycle_penalty, eol_penalty)
    return round(_clamp(signal_avg - viability_penalty + modern_bonus, 0.0, 1.0), 3)


def _peer_signal_avg(peer) -> float:
    return (peer.health_pct + peer.security_rating + peer.reliability_score) / 3


def score_technology(request: RecommendationRequest) -> RecommendationResponse:
    modernization_score = _modernization_score(request)

    if modernization_score >= MODERNIZATION_THRESHOLD:
        return RecommendationResponse(
            technology_id=request.technology_id,
            modernization_score=modernization_score,
            recommended_replacement_id=None,
            confidence_score=None,
        )

    modern_peers = [peer for peer in request.peers if peer.is_modern]
    if not modern_peers:
        return RecommendationResponse(
            technology_id=request.technology_id,
            modernization_score=modernization_score,
            recommended_replacement_id=None,
            confidence_score=None,
        )

    best_peer = max(modern_peers, key=_peer_signal_avg)
    confidence_score = round(
        _clamp((_peer_signal_avg(best_peer) / 100) - modernization_score, 0.0, 1.0), 3
    )

    return RecommendationResponse(
        technology_id=request.technology_id,
        modernization_score=modernization_score,
        recommended_replacement_id=best_peer.id,
        confidence_score=confidence_score,
    )
