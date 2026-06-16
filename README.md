# Video Call App - Backend Service

A production-grade Node.js/Express backend service that provides JWT token generation for LiveKit video calling infrastructure. This service handles secure token creation, input validation, rate limiting, and error management for a 1:1 video calling application.

## Overview

The backend is a lightweight token service built with:
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Validation**: Zod (runtime schema validation)
- **Logging**: Winston (structured logging)
- **Rate Limiting**: express-rate-limit (in-memory store)
- **Security**: Helmet (security headers), CORS configuration

### Architecture

```
src/
├── config/              # Environment configuration & validation
├── core/                # Cross-cutting concerns
│   ├── errors/         # Error definitions
│   ├── logger/         # Logging service
│   └── middleware/     # Express middleware
├── features/            # Feature modules
│   └── token/          # Token generation feature
│       ├── controller/ # HTTP request handlers
│       ├── service/    # Business logic
│       ├── routes/     # Express routes
│       ├── types/      # TypeScript interfaces
│       └── validator/  # Input validation
├── app.ts              # Express app setup
└── server.ts           # Server entry point
```

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm** or **yarn** or **pnpm**: Latest stable
- **LiveKit**: Active LiveKit Cloud account with API key
- **Environment Variables**: LIVEKIT_API_KEY and LIVEKIT_API_SECRET

## Installation

1. **Clone or extract the project**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your LiveKit credentials:
   ```
   NODE_ENV=development
   PORT=3000
   LIVEKIT_API_KEY=your_livekit_api_key
   LIVEKIT_API_SECRET=your_livekit_api_secret
   LIVEKIT_URL=https://your-livekit-instance.livekit.cloud
   LOG_LEVEL=debug
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ALLOWED_ORIGINS=http://localhost:3000
   ```

## Configuration

### Environment Variables

| Variable | Type | Required | Description |
|----------|------|----------|-------------|
| `NODE_ENV` | string | Yes | Environment mode: `development`, `production`, `test` |
| `PORT` | number | Yes | Server port (default: 3000) |
| `LIVEKIT_API_KEY` | string | Yes | LiveKit API key from console |
| `LIVEKIT_API_SECRET` | string | Yes | LiveKit API secret from console |
| `LIVEKIT_URL` | string | Yes | LiveKit server URL (e.g., `https://livekit.example.com`) |
| `LOG_LEVEL` | string | No | Log level: `debug`, `info`, `warn`, `error` (default: `info`) |
| `RATE_LIMIT_WINDOW_MS` | number | No | Rate limit window in milliseconds (default: 900000 = 15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | number | No | Max requests per window (default: 100) |
| `ALLOWED_ORIGINS` | string | No | Comma-separated CORS origins (default: `*`) |

### Configuration Validation

The server validates all environment variables on startup using Zod. If any required variable is missing or invalid, the server will fail with a descriptive error message and exit immediately.

## Running the Server

### Development Mode

```bash
npm run dev
```

Runs with hot-reload using `tsx`. The server will watch for file changes and restart automatically.

**Output:**
```
[INFO] 2024-06-16T10:30:45.123Z - Server running on http://localhost:3000
[INFO] 2024-06-16T10:30:45.456Z - Environment: development
[INFO] 2024-06-16T10:30:45.789Z - Health check: OK
```

### Production Mode

```bash
npm run build
npm start
```

1. **Build**: Compiles TypeScript to JavaScript in `dist/` directory
2. **Start**: Runs the compiled JavaScript

## API Documentation

### Health Check Endpoint

**Endpoint**: `GET /health`

**Response** (200 OK):
```json
{
  "status": "ok",
  "timestamp": "2024-06-16T10:30:45.123Z"
}
```

Use this endpoint for load balancer health checks and monitoring.

---

### Token Generation Endpoint

**Endpoint**: `POST /api/v1/token`

**Request Body**:
```json
{
  "roomId": "string (required)",
  "userName": "string (required)"
}
```

**Constraints**:
- `roomId`: 1-100 alphanumeric characters, hyphens, and underscores
- `userName`: 1-50 alphanumeric characters, hyphens, and spaces

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Example Request**:
```bash
curl -X POST http://localhost:3000/api/v1/token \
  -H "Content-Type: application/json" \
  -d '{
    "roomId": "ABC123",
    "userName": "John Doe"
  }'
```

### Error Responses

**400 Bad Request** - Invalid input:
```json
{
  "error": "ValidationError",
  "message": "Invalid room ID format",
  "details": {
    "field": "roomId",
    "reason": "Must contain only alphanumeric characters, hyphens, and underscores"
  }
}
```

**429 Too Many Requests** - Rate limit exceeded:
```json
{
  "error": "RateLimitError",
  "message": "Too many requests from this IP",
  "retryAfter": 60
}
```

**500 Internal Server Error** - Server error:
```json
{
  "error": "InternalServerError",
  "message": "Failed to generate token",
  "requestId": "req-12345"
}
```

---

## Error Handling

The server implements a centralized error handling strategy:

### Error Types

1. **ValidationError**: Invalid request parameters
   - HTTP Status: 400
   - Logged: Yes (with details)

2. **LiveKitError**: Issues with LiveKit API
   - HTTP Status: 503
   - Logged: Yes (with request context)

3. **RateLimitError**: Too many requests
   - HTTP Status: 429
   - Logged: No (expected behavior)

4. **InternalServerError**: Unexpected errors
   - HTTP Status: 500
   - Logged: Yes (with full stack trace)

### Error Response Format

Every error response includes:
- `error`: Error type/class name
- `message`: Human-readable error message
- `details`: Additional context (validation errors, etc.)
- `requestId`: Unique identifier for debugging (in production logs)

---

## Logging

Logs are structured and machine-parseable for production monitoring.

### Log Levels

- **debug**: Detailed information for development
- **info**: General informational messages
- **warn**: Warning messages (non-critical)
- **error**: Error messages (critical issues)

### Log Format

**Development** (human-readable):
```
[INFO] 2024-06-16T10:30:45.123Z - Token generated for room: ABC123
```

**Production** (JSON):
```json
{
  "timestamp": "2024-06-16T10:30:45.123Z",
  "level": "info",
  "message": "Token generated for room: ABC123",
  "roomId": "ABC123",
  "userName": "John Doe"
}
```

### Key Events Logged

- Server startup/shutdown
- Health check requests
- Token generation requests
- Validation errors
- LiveKit API errors
- Rate limit violations
- Rate limit resets (per IP)

---

## Rate Limiting

Rate limiting prevents abuse and DoS attacks.

### Configuration

- **Window**: 15 minutes (900,000 ms)
- **Limit**: 100 requests per IP per window
- **Storage**: In-memory (resets on server restart)

### Behavior

1. First request from an IP: Counter = 1
2. Subsequent requests: Counter incremented
3. When limit reached: Request rejected with 429 status
4. Response includes `Retry-After` header with seconds until reset

### Example

```bash
# Requests 1-100: OK
curl -X POST http://localhost:3000/api/v1/token ...

# Request 101: REJECTED
# Response: 429 Too Many Requests
# Header: Retry-After: 45
```

---

## Deployment

### Docker Deployment

1. **Build image**:
   ```bash
   docker build -t video-call-backend .
   ```

2. **Run container**:
   ```bash
   docker run -p 3000:3000 \
     -e NODE_ENV=production \
     -e PORT=3000 \
     -e LIVEKIT_API_KEY=your_key \
     -e LIVEKIT_API_SECRET=your_secret \
     -e LIVEKIT_URL=https://your-livekit.cloud \
     -e LOG_LEVEL=info \
     video-call-backend
   ```

3. **Docker Compose**:
   ```yaml
   version: '3.8'
   services:
     backend:
       build: .
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         PORT: 3000
         LIVEKIT_API_KEY: ${LIVEKIT_API_KEY}
         LIVEKIT_API_SECRET: ${LIVEKIT_API_SECRET}
         LIVEKIT_URL: ${LIVEKIT_URL}
       restart: unless-stopped
   ```

### Vercel Deployment

1. **Create `vercel.json`**:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "env": [
       "LIVEKIT_API_KEY",
       "LIVEKIT_API_SECRET",
       "LIVEKIT_URL",
       "LOG_LEVEL"
     ]
   }
   ```

2. **Deploy**:
   ```bash
   vercel deploy --prod
   ```

### AWS Lambda / Serverless

For serverless deployment, wrap the Express app using `serverless-http`:

```bash
npm install serverless-http
```

Update `src/server.ts`:
```typescript
import serverless from 'serverless-http';
import { app } from './app';

export const handler = serverless(app);
```

---

## Development

### Project Structure

```
src/
├── config/
│   └── env.ts                 # Environment validation
├── core/
│   ├── errors/
│   │   └── app-error.ts      # Error classes
│   ├── logger/
│   │   └── logger.ts         # Winston logger setup
│   └── middleware/
│       ├── cors-config.ts    # CORS configuration
│       ├── error-handler.ts  # Global error middleware
│       └── rate-limiter.ts   # Rate limiting middleware
├── features/
│   └── token/
│       ├── controller/
│       │   └── token-controller.ts
│       ├── service/
│       │   └── token-service.ts
│       ├── routes/
│       │   └── token-routes.ts
│       ├── types/
│       │   └── token-response.ts
│       └── validator/
│           └── token-validator.ts
├── app.ts                     # Express setup
└── server.ts                  # Server entry
```

### Code Standards

- **Naming**: camelCase for variables/functions, PascalCase for classes/types
- **Imports**: Absolute imports from `src/` (no relative paths)
- **Error Handling**: Always throw custom error classes, never plain strings
- **Logging**: Use logger service, never `console.log()`
- **Types**: Full TypeScript coverage, no `any` type
- **Comments**: Only for complex logic, not obvious code

### Building

```bash
npm run build
```

Compiles TypeScript to `dist/` with source maps.

### Type Checking

```bash
npm run type-check
```

Validates TypeScript without emitting files.

---

## Security Considerations

### Best Practices Implemented

1. **Environment Variables**: Never hardcode secrets
2. **Input Validation**: Zod schema validation on all inputs
3. **Rate Limiting**: Prevents brute force and DoS attacks
4. **Security Headers**: Helmet.js for standard HTTP headers
5. **CORS**: Configurable origin whitelist
6. **Error Messages**: Generic messages in production (no stack traces)
7. **Logging**: No sensitive data in logs (tokens, secrets)

### Recommendations

1. **Use HTTPS**: Always in production
2. **Rotate Secrets**: Regularly rotate LiveKit API secrets
3. **Monitor Logs**: Set up log aggregation (CloudWatch, Datadog, etc.)
4. **Alert on Errors**: Configure alerts for 5xx errors and rate limit spikes
5. **Update Dependencies**: Run `npm audit` regularly and update packages
6. **API Keys**: Use environment-specific keys for development/staging/production

---

## Troubleshooting

### Server won't start

**Error**: `Error: Missing required environment variable: LIVEKIT_API_KEY`

**Solution**: Ensure `.env` file exists and contains all required variables. Run:
```bash
cp .env.example .env
# Edit .env with your values
```

---

### Token generation fails with 503

**Error**: `LiveKitError: Failed to connect to LiveKit server`

**Solution**: Verify:
1. `LIVEKIT_URL` is correct and accessible
2. `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` are valid
3. Network connectivity to LiveKit server
4. LiveKit server is running

---

### Rate limiting blocking legitimate requests

**Error**: `429 Too Many Requests`

**Solution**: Adjust rate limit configuration:
```bash
# Increase window to 30 minutes (1800000 ms)
RATE_LIMIT_WINDOW_MS=1800000

# Increase max requests to 200
RATE_LIMIT_MAX_REQUESTS=200
```

For production with multiple servers, use Redis-backed rate limiting:
```bash
npm install redis express-rate-limit-redis
```

---

### High memory usage / Memory leak

**Solution**: 
1. Monitor with: `npm install pm2 && pm2 start dist/server.js`
2. Enable memory snapshots: `node --inspect dist/server.js`
3. Check logs for repeated errors: `grep "error" logs/*.log`

---

### CORS errors from Flutter client

**Error**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution**: Update `ALLOWED_ORIGINS` in `.env`:
```bash
# For development (allow any origin)
ALLOWED_ORIGINS=*

# For production (specific domains)
ALLOWED_ORIGINS=https://app.example.com,https://api.example.com
```

---

## Monitoring & Analytics

### Recommended Tools

1. **Logs**: ELK Stack, Datadog, CloudWatch
2. **Metrics**: Prometheus, New Relic, DataDog
3. **APM**: New Relic, Datadog, Elastic APM
4. **Uptime**: Healthchecks.io, Pingdom, UptimeRobot

### Key Metrics to Monitor

- Token generation success rate
- Token generation latency (p50, p95, p99)
- HTTP error rate (4xx, 5xx)
- Rate limit violations per minute
- Server memory and CPU usage
- LiveKit API response times

---

## Support & Contributing

For issues, questions, or contributions:
1. Check this README and troubleshooting section
2. Review error logs for specific error codes
3. Verify all environment variables are correctly set
4. Check LiveKit server status and connectivity

---

## License

Proprietary - Video Call Application