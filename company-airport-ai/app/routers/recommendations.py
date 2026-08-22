from fastapi import APIRouter

from app.models.schemas import RecommendationBatchRequest, RecommendationBatchResponse
from app.services.recommendations import score_technology

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("", response_model=RecommendationBatchResponse)
def get_recommendations(request: RecommendationBatchRequest) -> RecommendationBatchResponse:
    results = [score_technology(item) for item in request.items]
    return RecommendationBatchResponse(results=results)
