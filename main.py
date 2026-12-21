from fastapi import FastAPI, HTTPException
from monitor import get_system_metrics, logger
from schema import SystemMetrics
from fastapi.middleware.cors import CORSMiddleware
from database import create_tables, save_metrics, get_metrics_history
from datetime import datetime
import os

app= FastAPI()


frontend_origin = os.getenv("FRONTEND_ORIGIN")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_origin:
    allowed_origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    create_tables()

def validate_timestamp(timestamp):
    if timestamp is None:
        return None

    try:
        datetime.strptime(timestamp, "%Y-%m-%d %H:%M:%S")
        return timestamp

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid timestamp format. Use YYYY-MM-DD HH:MM:SS"
        )


@app.get("/")
def home():
    return {"message": "Linux Health Monitor API is running"}

# metric URL
@app.get("/metrics", response_model=SystemMetrics)
def metric():
    try:
        metrics = get_system_metrics()

        save_metrics(
            metrics["cpu"],
            metrics["memory"]["percent"],
            metrics["disk_usage"]["percent"],
            metrics["network"]["download_speed_mbps"],
            metrics["network"]["upload_speed_mbps"]
        )

        return metrics

    except Exception:
        logger.exception("Failed to retrieve or save metric data")
        raise HTTPException(
            status_code=500,
            detail="Unable to get metric data"
        )

# get histroy
@app.get("/metrics/history")
def metrics_history(
    limit: int = 100,
    start: str = None,
    end: str = None
):
    if limit < 1 or limit > 1000:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 1000"
        )

    start = validate_timestamp(start)
    end = validate_timestamp(end)

    if start and end:
        start_date = datetime.strptime(start, "%Y-%m-%d %H:%M:%S")
        end_date = datetime.strptime(end, "%Y-%m-%d %H:%M:%S")

        if start_date > end_date:
            raise HTTPException(
            status_code=400,
            detail="Start time must be before end time"
        )

    try:
        return get_metrics_history(limit, start, end)

    except Exception:
        logger.exception("Failed to retrieve metric history")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve metric history"
        )