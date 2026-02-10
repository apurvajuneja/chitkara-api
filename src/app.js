const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { askGemini } = require('./ai');
const { fibonacci, filterPrimes, computeLcm, computeHcf } = require('./math');

function cleanEnv(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().replace(/^['"]|['"]$/g, '');
}

function getOfficialEmail() {
  return cleanEnv(process.env.OFFICIAL_EMAIL) || 'your_email@chitkara.edu.in';
}

function getGeminiApiKey() {
  return (
    cleanEnv(process.env.GEMINI_API_KEY) ||
    cleanEnv(process.env.GOOGLE_API_KEY) ||
    cleanEnv(process.env.GOOGLE_GEMINI_API_KEY)
  );
}

function getGeminiModel() {
  return cleanEnv(process.env.GEMINI_MODEL) || 'gemini-1.5-flash';
}

const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 100);

const ALLOWED_KEYS = new Set(['fibonacci', 'prime', 'lcm', 'hcf', 'AI']);
const MAX_ARRAY_LENGTH = 100000;
const MAX_FIBONACCI_N = 10000;
const MAX_AI_INPUT_LENGTH = 500;

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors());
app.use(
  express.json({
    limit: '100kb',
    strict: true,
  })
);

app.use(
  rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      is_success: false,
      error: 'Too many requests. Please try again later.',
    },
  })
);

function successResponse(data) {
  return {
    is_success: true,
    official_email: getOfficialEmail(),
    data,
  };
}

function errorResponse(res, statusCode, message) {
  return res.status(statusCode).json({
    is_success: false,
    error: message,
  });
}

function assertSingleAllowedKey(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a valid JSON object.';
  }

  const keys = Object.keys(body);
  if (keys.length !== 1) {
    return 'Exactly one key is required: fibonacci, prime, lcm, hcf, or AI.';
  }

  if (!ALLOWED_KEYS.has(keys[0])) {
    return 'Invalid key. Allowed keys are: fibonacci, prime, lcm, hcf, AI.';
  }

  return null;
}

app.get('/health', (_req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: getOfficialEmail(),
  });
});

app.post('/bfhl', async (req, res) => {
  const validationError = assertSingleAllowedKey(req.body);
  if (validationError) {
    return errorResponse(res, 400, validationError);
  }

  const key = Object.keys(req.body)[0];
  const value = req.body[key];

  try {
    if (key === 'fibonacci') {
      const result = fibonacci(value, MAX_FIBONACCI_N);
      if (result.error) {
        return errorResponse(res, 400, result.error);
      }
      return res.status(200).json(successResponse(result.data));
    }

    if (key === 'prime') {
      const result = filterPrimes(value, MAX_ARRAY_LENGTH);
      if (result.error) {
        return errorResponse(res, 400, result.error);
      }
      return res.status(200).json(successResponse(result.data));
    }

    if (key === 'lcm') {
      const result = computeLcm(value, MAX_ARRAY_LENGTH);
      if (result.error) {
        return errorResponse(res, 400, result.error);
      }
      return res.status(200).json(successResponse(result.data));
    }

    if (key === 'hcf') {
      const result = computeHcf(value, MAX_ARRAY_LENGTH);
      if (result.error) {
        return errorResponse(res, 400, result.error);
      }
      return res.status(200).json(successResponse(result.data));
    }

    if (key === 'AI') {
      if (typeof value !== 'string' || value.trim().length === 0) {
        return errorResponse(res, 400, 'AI must be a non-empty string.');
      }

      if (value.length > MAX_AI_INPUT_LENGTH) {
        return errorResponse(
          res,
          400,
          `AI input exceeds maximum allowed length of ${MAX_AI_INPUT_LENGTH}.`
        );
      }

      const answer = await askGemini({
        prompt: value,
        apiKey: getGeminiApiKey(),
        model: getGeminiModel(),
      });
      return res.status(200).json(successResponse(answer));
    }

    return errorResponse(res, 400, 'Invalid request key.');
  } catch (err) {
    if (key === 'AI') {
      return errorResponse(res, 500, `AI request failed: ${err.message}`);
    }

    return errorResponse(res, 500, 'Internal server error.');
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return errorResponse(res, 400, 'Invalid JSON payload.');
  }

  return errorResponse(res, 500, 'Internal server error.');
});

app.use((_req, res) => {
  return errorResponse(res, 404, 'Route not found.');
});

module.exports = app;
