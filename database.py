
import os
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient, DESCENDING

# Load local environment variables.
load_dotenv(Path(__file__).resolve().parent / ".env")

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "syspulse")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is missing from environment variables.")

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=10000,
    tz_aware=True
)

database = client[DATABASE_NAME]
metrics_collection = database["metric_snapshots"]


def create_tables():
    # Verify database connectivity.
    client.admin.command("ping")

    # Index timestamps for efficient history queries.
    metrics_collection.create_index(
        [("timestamp", DESCENDING)]
    )


def save_metrics(cpu, memory, disk, download, upload):
    record = {
        "timestamp": datetime.now(timezone.utc),
        "cpu_percent": cpu,
        "memory_percent": memory,
        "disk_percent": disk,
        "download_mbps": download,
        "upload_mbps": upload
    }

    metrics_collection.insert_one(record)


def get_metrics_history(limit=100, start=None, end=None):
    query = {}

    if start:
        start_time = datetime.strptime(
            start, "%Y-%m-%d %H:%M:%S"
        ).replace(tzinfo=timezone.utc)

        query.setdefault("timestamp", {})["$gte"] = start_time

    if end:
        end_time = datetime.strptime(
            end, "%Y-%m-%d %H:%M:%S"
        ).replace(tzinfo=timezone.utc)

        query.setdefault("timestamp", {})["$lte"] = end_time

    records = metrics_collection.find(
        query
    ).sort(
        "timestamp", DESCENDING
    ).limit(limit)

    history = []

    for record in records:
        timestamp = record["timestamp"]

        history.append({
            "id": str(record["_id"]),
            "timestamp": timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "cpu_percent": record["cpu_percent"],
            "memory_percent": record["memory_percent"],
            "disk_percent": record["disk_percent"],
            "download_mbps": record.get("download_mbps"),
            "upload_mbps": record.get("upload_mbps")
        })

    return history
