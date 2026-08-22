"""Deterministic velocity/ETA scoring — no model hosting. Compares actual progress
against the linear-schedule expectation between start_date and target_date to derive
a velocity_score, then projects an ETA from the observed daily progress rate."""

from datetime import date, datetime, timedelta

from app.models.schemas import VelocityPrediction, VelocityPredictionRequest

MIN_VELOCITY_SCORE = 0.2
MAX_VELOCITY_SCORE = 2.0


def _parse_date(value: str) -> date:
    return datetime.fromisoformat(value).date()


def _clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def predict_velocity(
    request: VelocityPredictionRequest, today: date | None = None
) -> VelocityPrediction:
    today = today or date.today()
    start = _parse_date(request.start_date)
    target = _parse_date(request.target_date)
    progress = _clamp(request.progress_pct, 0.0, 100.0)

    if progress >= 100.0:
        return VelocityPrediction(
            flight_id=request.flight_id, velocity_score=MAX_VELOCITY_SCORE, eta=today.isoformat()
        )

    total_days = (target - start).days
    elapsed_days = (today - start).days

    if total_days <= 0 or elapsed_days <= 0:
        velocity_score = 1.0
    else:
        expected_progress = min(100.0, (elapsed_days / total_days) * 100)
        velocity_score = 1.0 if expected_progress <= 0 else progress / expected_progress
    velocity_score = _clamp(velocity_score, MIN_VELOCITY_SCORE, MAX_VELOCITY_SCORE)

    if elapsed_days > 0 and progress > 0:
        daily_rate = progress / elapsed_days
        remaining_days = (100.0 - progress) / daily_rate
        eta = today + timedelta(days=round(remaining_days))
    else:
        eta = target

    return VelocityPrediction(
        flight_id=request.flight_id,
        velocity_score=round(velocity_score, 3),
        eta=eta.isoformat(),
    )
