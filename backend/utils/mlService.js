const axios = require('axios');

/**
 * Normalize the ML service base URL from environment configuration.
 */
const getMlServiceUrl = () => {
  const raw = (process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001').trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }
  const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(raw);
  return `${isLocal ? 'http' : 'https'}://${raw}`;
};

/**
 * Resolve request timeout (ms) for ML service calls.
 */
const getMlTimeoutMs = (defaultMs = 45000) => {
  const parsed = Number.parseInt(process.env.ML_SERVICE_TIMEOUT_MS, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultMs;
};

/**
 * Fire-and-forget warm-up ping for Render free-tier cold starts.
 */
const warmUpMlService = () => {
  const url = `${getMlServiceUrl()}/health`;
  axios.get(url, { timeout: 10000 }).catch(() => {
    // Non-blocking warm-up; prediction fallback remains active if ML service is booting.
  });
};

module.exports = {
  getMlServiceUrl,
  getMlTimeoutMs,
  warmUpMlService,
};
