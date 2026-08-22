from datetime import date, timedelta

from app.models.schemas import VelocityPredictionRequest
from app.services.velocity import predict_velocity

TODAY = date(2026, 8, 21)


def test_on_schedule_progress_yields_velocity_near_one() -> None:
    request = VelocityPredictionRequest(
        flight_id="f1",
        start_date=(TODAY - timedelta(days=10)).isoformat(),
        target_date=(TODAY + timedelta(days=10)).isoformat(),
        progress_pct=50.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.flight_id == "f1"
    assert 0.9 <= prediction.velocity_score <= 1.1


def test_behind_schedule_progress_yields_low_velocity() -> None:
    request = VelocityPredictionRequest(
        flight_id="f2",
        start_date=(TODAY - timedelta(days=10)).isoformat(),
        target_date=(TODAY + timedelta(days=10)).isoformat(),
        progress_pct=10.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.velocity_score < 1.0


def test_ahead_of_schedule_progress_yields_high_velocity() -> None:
    request = VelocityPredictionRequest(
        flight_id="f3",
        start_date=(TODAY - timedelta(days=10)).isoformat(),
        target_date=(TODAY + timedelta(days=10)).isoformat(),
        progress_pct=90.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.velocity_score > 1.0


def test_completed_progress_yields_todays_eta_and_capped_velocity() -> None:
    request = VelocityPredictionRequest(
        flight_id="f4",
        start_date=(TODAY - timedelta(days=30)).isoformat(),
        target_date=(TODAY + timedelta(days=5)).isoformat(),
        progress_pct=100.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.eta == TODAY.isoformat()
    assert prediction.velocity_score == 2.0


def test_velocity_score_is_clamped_to_bounds() -> None:
    request = VelocityPredictionRequest(
        flight_id="f5",
        start_date=(TODAY - timedelta(days=1)).isoformat(),
        target_date=(TODAY + timedelta(days=100)).isoformat(),
        progress_pct=90.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.velocity_score <= 2.0


def test_zero_elapsed_days_does_not_divide_by_zero() -> None:
    request = VelocityPredictionRequest(
        flight_id="f6",
        start_date=TODAY.isoformat(),
        target_date=(TODAY + timedelta(days=30)).isoformat(),
        progress_pct=0.0,
    )
    prediction = predict_velocity(request, today=TODAY)
    assert prediction.velocity_score == 1.0
    assert prediction.eta == (TODAY + timedelta(days=30)).isoformat()
