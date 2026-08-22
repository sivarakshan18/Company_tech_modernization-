from fastapi import FastAPI

from app.routers import predict_velocity, recommendations

app = FastAPI(title="Company Airport AI Service")

app.include_router(predict_velocity.router)
app.include_router(recommendations.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
