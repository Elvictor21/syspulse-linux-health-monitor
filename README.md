# SysPulse — Linux Server Health Monitor

**A real-time Linux system monitoring dashboard built with FastAPI, React, and MongoDB.**

![SysPulse Dashboard](syspulse-dashboard.png.png)

[Live Dashboard](https://syspulse-dashboard.onrender.com) · [API Documentation](https://syspulse-api-zy3r.onrender.com/docs) · [GitHub Repository](https://github.com/Elvictor21/syspulse-linux-health-monitor)

## Overview

SysPulse is a Linux server monitoring application that collects, stores, and visualizes system performance metrics through a web-based dashboard.

The application uses a Python FastAPI backend to collect system metrics with `psutil`, MongoDB Atlas to store historical snapshots, and a React frontend to display real-time telemetry and performance trends.

## Features

- **CPU Monitoring:** View processor utilization and performance trends.
- **Memory Monitoring:** Track RAM usage, available memory, and utilization.
- **Disk Monitoring:** Monitor storage capacity and available disk space.
- **Network Monitoring:** Track network traffic, download speeds, and upload speeds.
- **Process Monitoring:** Inspect resource consumption by running processes.
- **System Information:** View hostname, operating system, CPU cores, and uptime.
- **Historical Metrics:** Store and retrieve monitoring snapshots using MongoDB.
- **Performance Dashboard:** Visualize system metrics using interactive charts.
- **Alerts:** Display threshold-based system health indicators.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Charts | Recharts |
| Backend | Python, FastAPI |
| System Metrics | psutil |
| Database | MongoDB Atlas |
| API Server | Uvicorn |
| Version Control | Git and GitHub |
| Frontend Hosting | Render Static Site |
| Backend Hosting | Render Web Service |
| Containerization | Docker |

## Architecture

```text
                 User / Browser
                       |
                       v
              React Dashboard
                 (Render)
                       |
                 HTTP Requests
                       |
                       v
               FastAPI Backend
                  (Render)
                       |
             +---------+---------+
             |                   |
             v                   v
         psutil              MongoDB Atlas
             |                   |
             v                   v
       System Metrics       Historical Data
             |                   |
             +---------+---------+
                       |
                       v
                Dashboard Charts
```

## Project Structure

```text
syspulse-linux-health-monitor/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── README.md
│
├── main.py
├── monitor.py
├── database.py
├── schema.py
├── requirements.txt
├── Dockerfile
├── .dockerignore
└── .gitignore
```

## Running Locally

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- MongoDB Atlas account or an accessible MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Elvictor21/syspulse-linux-health-monitor.git

cd syspulse-linux-health-monitor
```

### 2. Set up the backend

Create and activate a virtual environment:

**Linux/macOS**

```bash
python3 -m venv venv
source venv/bin/activate
```

**Windows PowerShell**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure backend environment variables

Create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=syspulse
FRONTEND_ORIGIN=http://localhost:5173
```

Replace the MongoDB placeholder with your own connection string.

Never commit `.env` or expose database credentials.

### 4. Start the backend

From the project root:

```bash
uvicorn main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_USE_MOCK_DATA=false
VITE_POLL_INTERVAL_MS=5000
```

Start the development server:

```bash
npm run dev
```

Open:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health check |
| GET | `/metrics` | Collect and return current system metrics |
| GET | `/metrics/history` | Retrieve historical metric snapshots |

The history endpoint supports optional parameters:

- `limit`: Number of records to retrieve.
- `start`: Start timestamp (`YYYY-MM-DD HH:MM:SS`).
- `end`: End timestamp (`YYYY-MM-DD HH:MM:SS`).

## Deployment

SysPulse is deployed using Render and MongoDB Atlas.

- **Frontend:** https://syspulse-dashboard.onrender.com
- **Backend:** https://syspulse-api-zy3r.onrender.com
- **API Documentation:** https://syspulse-api-zy3r.onrender.com/docs
- **Database:** MongoDB Atlas

Production environment variables are configured through the hosting platform rather than committed to the repository.

## Deployment Limitations

The current public deployment uses free hosting resources.

- Render free web services spin down after periods of inactivity. The first request after inactivity may take longer to respond.
- Monitoring collection pauses while the backend is asleep.
- The deployed application monitors the Linux environment running the backend on Render. It does not directly monitor the developer's local Ubuntu machine.
- Continuous, always-on monitoring would require an always-running monitoring host.

These limitations are important when interpreting the dashboard's live metrics.

## Future Improvements

- Automated testing and CI/CD integration.
- Container-based deployment.
- Monitoring multiple remote Linux servers.
- Alert notifications.
- Improved historical analytics and reporting.
- Infrastructure provisioning with Terraform.

## Author

**Uma Victor**

GitHub: [@Elvictor21](https://github.com/Elvictor21)

---

*SysPulse is a hands-on DevOps and Linux monitoring portfolio project.*
