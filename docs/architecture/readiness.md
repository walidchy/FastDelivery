# BF-001 • Readiness contract

A successful request is a point-in-time observation. No uptime percentage is inferred.

Request | Result | Consumer
---|---|---
GET /api/v1/status on port 8080 | 200 with `{"status":"UP"}` after a successful singleton read | Next server
Same endpoint with missing marker or data access error | 503 Problem Details, generic message | Next server
GET /actuator/health | Aggregate application health without details | Local operator
GET /api/status on port 3000 | 200 ready, 503 storage, or 502 offline in the state field | Browser

The browser queries on load, on demand and every 30 seconds while active. A failed request to Next is treated as offline. A 503 from the API proves the server responded, so the UI marks storage unavailable. A missing API reply leaves storage unverified. A page already rendered does not prove a new navigation will succeed.

The backend generates X-Correlation-ID for the status response and disables caching. No credentials reach browser code. Only GET on the documented API, Swagger resources and aggregate health is permitted. No cross-origin browser access is required. Actuator collects request metrics internally. End-to-end log correlation, authenticated operations, alerting and TLS are later deployment work.

The local service binds to loopback. Docker binds inside the network and publishes only loopback ports. Never expose development servers, Swagger, the installation check or the local data directory on a public interface.
