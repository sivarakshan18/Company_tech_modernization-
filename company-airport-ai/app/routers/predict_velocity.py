from fastapi import APIRouter

from app.models.schemas import VelocityBatchRequest, VelocityBatchResponse
from app.services.velocity import predict_velocity

router = APIRouter(prefix="/predict", tags=["predict"])


@router.post("/velocity", response_model=VelocityBatchResponse)
def predict_velocity_batch(request: VelocityBatchRequest) -> VelocityBatchResponse:
    predictions = [predict_velocity(flight) for flight in request.flights]
    return VelocityBatchResponse(predictions=predictions)
