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


def test_eol_passed_penalises_score_below_threshold():
    """A technology past its EOL date is scored down even when its own health signals
    are healthy — the vendor has stopped shipping security fixes."""
    healthy = dict(
        technology_id="t-eol",
        category="backend",
        is_modern=False,
        health_pct=85.0,
        security_rating=85.0,
        reliability_score=85.0,
        lifecycle_state="Supported",
    )
    without = score_technology(RecommendationRequest(**healthy))
    with_eol = score_technology(RecommendationRequest(**healthy, days_to_eol=-400))

    assert without.modernization_score > with_eol.modernization_score
    assert with_eol.modernization_score == round(0.85 - 0.3, 3)


def test_eol_approaching_penalises_less_than_passed():
    """Approaching EOL is a warning, not the same verdict as being past it."""
    base = dict(
        technology_id="t-soon",
        category="devops",
        is_modern=False,
        health_pct=70.0,
        security_rating=70.0,
        reliability_score=70.0,
        lifecycle_state="Supported",
    )
    approaching = score_technology(RecommendationRequest(**base, days_to_eol=60))
    passed = score_technology(RecommendationRequest(**base, days_to_eol=-1))
    far_off = score_technology(RecommendationRequest(**base, days_to_eol=900))

    assert passed.modernization_score < approaching.modernization_score
    assert approaching.modernization_score < far_off.modernization_score


def test_missing_eol_date_is_neutral():
    """No published EOL must not be treated as an expired one."""
    base = dict(
        technology_id="t-none",
        category="frontend",
        is_modern=True,
        health_pct=90.0,
        security_rating=90.0,
        reliability_score=90.0,
        lifecycle_state="Supported",
    )
    assert (
        score_technology(RecommendationRequest(**base)).modernization_score
        == score_technology(RecommendationRequest(**base, days_to_eol=None)).modernization_score
    )
