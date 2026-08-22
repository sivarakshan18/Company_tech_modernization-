from pydantic import BaseModel


class VelocityPredictionRequest(BaseModel):
    flight_id: str
    start_date: str
    target_date: str
    progress_pct: float


class VelocityPrediction(BaseModel):
    flight_id: str
    velocity_score: float
    eta: str | None


class VelocityBatchRequest(BaseModel):
    flights: list[VelocityPredictionRequest]


class VelocityBatchResponse(BaseModel):
    predictions: list[VelocityPrediction]


class RecommendationPeer(BaseModel):
    id: str
    name: str
    is_modern: bool
    health_pct: float
    security_rating: float
    reliability_score: float


class RecommendationRequest(BaseModel):
    technology_id: str
    category: str
    is_modern: bool
    health_pct: float
    security_rating: float
    reliability_score: float
    lifecycle_state: str
    # Other technologies in the same TechCategory, supplied by the caller's catalog —
    # the AI service has no DB access of its own, so replacement candidates must be
    # passed in rather than looked up.
    peers: list[RecommendationPeer] = []


class RecommendationResponse(BaseModel):
    technology_id: str
    modernization_score: float
    recommended_replacement_id: str | None
    confidence_score: float | None


class RecommendationBatchRequest(BaseModel):
    items: list[RecommendationRequest]


class RecommendationBatchResponse(BaseModel):
    results: list[RecommendationResponse]
