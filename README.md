# BFHL REST API (Node.js + Express)

Production-ready REST API implementing:

- `GET /health`
- `POST /bfhl`

## Features

- Strict request validation and schema enforcement
- Uniform success/error JSON response format
- Graceful invalid JSON handling (`400`)
- Rate limiting and secure headers (`helmet`)
- Gemini AI integration for `AI` key
- BigInt-safe calculations for LCM/HCF/Fibonacci

## Tech

- Node.js (LTS, `>=18`)
- Express.js
- Google Gemini REST API

## Setup

```bash
npm install
cp .env.example .env
```

Set required environment variables in `.env`:

- `OFFICIAL_EMAIL` (required for evaluation)
- `GEMINI_API_KEY` (required for `AI` operation)

Run locally:

```bash
npm start
```

Server runs on `http://localhost:3000` by default.

## API Contract

### 1) GET `/health`

Response (`200`):

```json
{
  "is_success": true,
  "official_email": "YOUR_CHITKARA_EMAIL"
}
```

### 2) POST `/bfhl`

Rules:

- Body must be valid JSON object
- Exactly one key required
- Allowed keys only: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`

Success response (`200`):

```json
{
  "is_success": true,
  "official_email": "YOUR_CHITKARA_EMAIL",
  "data": "<result>"
}
```

Error response (`4xx/5xx`):

```json
{
  "is_success": false,
  "error": "Descriptive error message"
}
```

## Example Requests

Fibonacci:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci":7}'
```

Prime filter:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime":[2,4,7,9,11]}'
```

LCM:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"lcm":[12,18,24]}'
```

HCF:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"hcf":[24,36,60]}'
```

AI:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI":"What is the capital city of Maharashtra?"}'
```

## Deployment (Render/Railway/Vercel)

1. Push this project to a public GitHub repository.
2. Create a new Web Service (Render/Railway) or Node Serverless deployment (Vercel).
3. Set environment variables:
   - `OFFICIAL_EMAIL`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional)
4. Build command: `npm install`
5. Start command: `npm start`

After deployment, verify:

- `GET https://<your-domain>/health`
- `POST https://<your-domain>/bfhl`

## Notes for Automated Evaluation

- Invalid JSON returns `400` with JSON error body.
- Missing/extra/unknown keys return `400`.
- Invalid data types return `400`.
- AI provider failures return `500` with JSON error body.
- All endpoints always return JSON.
