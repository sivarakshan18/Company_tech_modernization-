from app.models.schemas import RecommendationPeer, RecommendationRequest
from app.services.recommendations import score_technology


def _peer(id_: str, is_modern: bool, score: float = 90.0) -> RecommendationPeer:
    return RecommendationPeer(
        id=id_,
        name=id_,
        is_modern=is_modern,
        health_pct=score,
        security_rating=score,
        reliability_score=score,
    )


def test_modern_healthy_tech_has_no_recommendation() -> None:
    request = RecommendationRequest(
        technology_id="t1",
        category="frontend",
        is_modern=True,
        health_pct=95,
        security_rating=94,
        reliability_score=95,
        lifecycle_state="Supported",
        peers=[],
    )
    result = score_technology(request)
    assert result.modernization_score >= 0.6
    assert result.recommended_replacement_id is None
    assert result.confidence_score is None


def test_deprecated_tech_recommends_best_modern_peer() -> None:
    request = RecommendationRequest(
        technology_id="t2",
        category="frontend",
        is_modern=False,
        health_pct=28,
        security_rating=25,
        reliability_score=40,
        lifecycle_state="Deprecated",
        peers=[
            _peer("peer-low", True, 60.0),
            _peer("peer-high", True, 95.0),
            _peer("peer-legacy", False, 20.0),
        ],
    )
    result = score_technology(request)
    assert result.modernization_score < 0.6
    assert result.recommended_replacement_id == "peer-high"
    assert result.confidence_score is not None


def test_low_score_without_modern_peers_has_no_recommendation() -> None:
    request = RecommendationRequest(
        technology_id="t3",
        category="devops",
        is_modern=False,
        health_pct=48,
        security_rating=45,
        reliability_score=60,
        lifecycle_state="Deprecated",
        peers=[],
    )
    result = score_technology(request)
    assert result.recommended_replacement_id is None
