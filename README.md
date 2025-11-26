# Geofence Service

A location-based service that tracks vehicles as they move through geographic zones.

## Features

*   **Ingest Location Events**: Accepts GPS coordinates via HTTP POST.
*   **Zone Detection**: Determines if a vehicle is inside a defined polygon (e.g., Downtown, Airport).
*   **State Management**: Stores the current state of each vehicle in Redis for fast access.
*   **Event History**: Logs all transitions (enter, exit, move) to MongoDB.
*   **Geospatial Queries**: Uses MongoDB's `$geoIntersects` for accurate point-in-polygon checks.

## Tech Stack

*   **Node.js**: Runtime environment.
*   **Express**: Web framework.
*   **MongoDB**: Primary database for zones and event history.
*   **Redis (Upstash)**: In-memory store for current vehicle state.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file in the root directory:
    ```env
    MONGO_URI=your_mongo_connection_string
    UPSTASH_REDIS_REST_URL=your_upstash_url
    UPSTASH_REDIS_REST_TOKEN=your_upstash_token
    PORT=3000
    ```

3.  **Seed Zones**:
    Populate the database with initial zones:
    ```bash
    node scripts/seed-zones.js
    ```

4.  **Run the Server**:
    ```bash
    node app.js
    ```

## API Endpoints

### 1. Update Location
**POST** `/locations`

Body:
```json
{
  "vehicle_id": "veh123",
  "lat": 12.975,
  "lon": 77.595,
  "ts": "2025-11-26T10:00:00Z"
}
```

Response:
```json
{
  "status": "ok",
  "event_type": "enter",
  "prev_zone": null,
  "curr_zone": "downtown"
}
```

### 2. Get Vehicle Status
**GET** `/vehicles/:id/zone`

Response:
```json
{
  "vehicle_id": "veh123",
  "zone_id": "downtown",
  "last_ts": "2025-11-26T10:00:00.000Z",
  "lat": 12.975,
  "lon": 77.595
}
```

### 3. List Zones
**GET** `/zones`

Query Params: `?page=1&limit=10`

Response:
```json
{
  "zones": [ ... ],
  "totalPages": 1,
  "currentPage": 1,
  "totalZones": 2
}
```

## Testing

We have included scripts to verify the system's functionality and performance.

### 1. Integration Test
Verifies the end-to-end flow: entering a zone, moving inside, and exiting.
```bash
node scripts/integration-test.js
```
*   **Checks**: `GET /zones`, `POST /locations` (Outside -> Enter -> Move -> Exit), and verifies Redis state at each step.

### 2. Stress Test
Simulates high concurrency to ensure the system handles load without crashing.
```bash
node scripts/stress-test.js
```
*   **Scenario**: 50 concurrent vehicles moving from West to East through the "Downtown" zone.
*   **Metrics**: Throughput (req/s), Error rate, and Event detection count.

## How Redis is Working Here

Redis is used as a **high-speed state store** to decouple the "current status" from the "historical log".

1.  **Instant Lookups**: When you call `GET /vehicles/:id/zone`, we fetch directly from Redis (O(1) time complexity). We do *not* scan the MongoDB history collection, which would be slow as data grows.
2.  **State Comparison**: When a new location arrives, we need to know the *previous* zone to determine if it's an `enter` or `exit` event. Fetching this from Redis is much faster than querying the last document from MongoDB.
3.  **Atomic Updates**: We update the vehicle's state (lat, lon, zone, timestamp) in Redis immediately after processing, ensuring the next request sees the latest data.

## How to Make It Faster (Optimization)

The current architecture is robust, but here is how to scale it for millions of events:

1.  **In-Memory Geofencing (Turf.js)**:
    *   *Current*: We query MongoDB `$geoIntersects` for every point. This involves a network roundtrip to the DB.
    *   *Faster*: Load all Zone polygons into the Node.js application memory on startup. Use a library like `turf` to check `booleanPointInPolygon` inside the code. This eliminates the DB read for zone detection.
    *   *Trade-off*: You must reload the app or implement a refresh mechanism when zones change.

2.  **Asynchronous Writes**:
    *   *Current*: We wait for the MongoDB write (history log) to finish before sending the HTTP 200 response.
    *   *Faster*: Push the event to a queue (Redis Stream, Kafka, RabbitMQ) and have a background worker save it to MongoDB. Return 200 immediately after the Redis state update.

3.  **Redis Geospatial**:
    *   Redis has `GEOADD` and `GEORADIUS` commands. We could store vehicle locations in Redis's geospatial index for ultra-fast "nearby" queries, though complex polygon checks are still better handled by Mongo or Turf.js.

