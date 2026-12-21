
from pydantic import BaseModel


class MemoryMetrics(BaseModel):
    percent: float
    total_gb: float
    available_gb: float


class CPUMetrics(BaseModel):
    percent: float


class DiskMetrics(BaseModel):
    percent: float
    total_gb: float
    free_gb: float


class NetworkMetrics(BaseModel):
    bytes_sent: int
    bytes_received: int
    packets_sent: int
    packets_received: int
    download_speed_mbps: float
    upload_speed_mbps: float


class ProcessMetrics(BaseModel):
    pid: int
    name: str
    memory_percent: float
    cpu_percent: float


class UptimeMetrics(BaseModel):
    days: int
    hours: int
    minutes: int


class SystemInfo(BaseModel):
    hostname: str
    operating_system: str
    cpu_cores: int
    uptime: UptimeMetrics


class SystemMetrics(BaseModel):
    cpu: float
    memory: MemoryMetrics
    disk_usage: DiskMetrics
    network: NetworkMetrics
    top_processes: list[ProcessMetrics]
    system_info: SystemInfo
