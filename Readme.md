# BUNCHA Assignment

Lightweight 3-microservice prototype that accepts messages, routes them by channel (email / sms / whatsapp), simulates delivery, and records observability logs.

    - task-router/ — REST API that accepts incoming messages and writes to Mongo (messages collection). Implements idempotency.

    - delivery-worker/ — Worker that listens to Mongo Change Streams for a configured channel, simulates delivery, updates message status and schedules retries.

    - logging-service/ — Receives structured logs (HTTP) and either indexes to Elasticsearch (if configured) or prints to console (fallback).

    - docker-compose.yml — dev compose for local run (Mongo + services).

---

## How to Run

### 1. Prerequisites

    - Node.js, Docker & Docker Compose

### 2. Clone the repository

```bash
git clone https://github.com/Vimal567/Buncha-assignment.git
```

---

## 3. Start backend services

```bash
docker compose up -d
docker exec -it bunchaassignment-mongo-1 mongosh --eval "rs.initiate()"
docker compose restart task-router delivery-worker logging-service
```

---

Enjoy Testing!
