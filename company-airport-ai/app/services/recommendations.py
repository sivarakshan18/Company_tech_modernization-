"""Deterministic tech-modernization scoring — no model hosting. modernization_score is
a weighted read of the technology's own health/security/reliability signals and
lifecycle state; a replacement is only recommended when the score is low AND a modern
peer in the same category was supplied by the caller."""

from app.models.schemas import RecommendationRequest, RecommendationResponse

MODERNIZATION_THRESHOLD = 0.6
DEPRECATED_PENALTY = 0.3
MODERN_BONUS = 0.1


def _clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def _modernization_score(request: RecommendationRequest) -> float:
    signal_avg = (
        (request.health_pct + request.security_rating + request.reliability_score) / 3 / 100
    )
    lifecycle_penalty = DEPRECATED_PENALTY if request.lifecycle_state == "Deprecated" else 0.0
    modern_bonus = MODERN_BONUS if request.is_modern else 0.0
    return round(_clamp(signal_avg - lifecycle_penalty + modern_bonus, 0.0, 1.0), 3)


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
