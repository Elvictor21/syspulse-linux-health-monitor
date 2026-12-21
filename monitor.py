import psutil
import logging
import os
import time
import platform

DISK_THRESHOLD = int(os.getenv("DISK_THRESHOLD", "80"))


logger = logging.getLogger()
logger.setLevel(logging.INFO)

console_handler = logging.StreamHandler()
file_handler = logging.FileHandler("monitor.log")

formatter = logging.Formatter(
    "%(asctime)s - %(levelname)s - %(message)s"
)

console_handler.setFormatter(formatter)
file_handler.setFormatter(formatter)

logger.addHandler(console_handler)
logger.addHandler(file_handler)


def get_cpu_usage():
    cpu_usage = psutil.cpu_percent(interval=1)
    return cpu_usage

def get_user_memory():
    memory = psutil.virtual_memory()

    data={
        "percent":memory.percent,
        "total_gb":round(memory.total / (1024 ** 3), 2),
        "available_gb":round(memory.available / (1024 ** 3),2)
    }
    return data
def get_disk_usage():
    disk = psutil.disk_usage('/')
    data={
       "percent":disk.percent,
       "total_gb":round(disk.total /(1024 ** 3),2),
       "free_gb": round(disk.free /(1024 ** 3),2)
    }
    if disk.percent > DISK_THRESHOLD:
       logger.warning(f"Disk usage is critical: {disk.percent}%")
    return data

# network monitoring

def get_network_usage():
    network= psutil.net_io_counters()
    bytes_sent_before = network.bytes_sent
    bytes_received_before = network.bytes_recv

    # stops the execution for 2 seconds
    time.sleep(2)
    network_after=psutil.net_io_counters()

    bytes_received = network_after.bytes_recv - bytes_received_before
    download_speed = bytes_received / 2
    download_speed_mbps= download_speed /1000000
    
    bytes_sent= network_after.bytes_sent - bytes_sent_before
    upload_speed= bytes_sent /2
    upload_speed_mbps = upload_speed / 1000000
    data={
        "bytes_sent": network_after.bytes_sent,
        "bytes_received": network_after.bytes_recv,
        "packets_sent": network_after.packets_sent,
        "packets_received": network_after.packets_recv,
        "download_speed_mbps": download_speed_mbps,
        "upload_speed_mbps": upload_speed_mbps
    }
    return data


def get_top_processes():
    processes = []

    for process in psutil.process_iter(
        ['pid', 'name', 'memory_percent', 'cpu_percent']
    ):
        info = process.info
        info['cpu_percent'] = process.cpu_percent()
        processes.append(info)

    sorted_processes = sorted(
        processes,
        key=lambda process: process['memory_percent'],
        reverse=True
    )

    return sorted_processes[:5]

def get_system_info():
    boot_time = psutil.boot_time()
    uptime_seconds = time.time() - boot_time

    days = int(uptime_seconds // 86400)
    hours = int((uptime_seconds % 86400) // 3600)
    minutes = int((uptime_seconds % 3600) // 60)

    data = {
        "hostname": platform.node(),
        "operating_system": platform.system(),
        "cpu_cores": psutil.cpu_count(logical=True),
        "uptime": {
            "days": days,
            "hours": hours,
            "minutes": minutes
        }
    }

    return data

def get_system_metrics():
    data={
    "cpu": get_cpu_usage(),
    "memory": get_user_memory(),
    "disk_usage": get_disk_usage(),
    "network":get_network_usage(),
    "top_processes": get_top_processes(),
    "system_info": get_system_info()
    }
    return data

logger.info("Linux Health Monitor started")

if __name__ == "__main__":
    print(get_system_metrics())

