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

const isLocalMlUrl = (url) =>
  /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url);

/**
 * Resolve request timeout (ms) for ML service calls.
 */
const getMlTimeoutMs = (defaultMs = 45000) => {
  const parsed = Number.parseInt(process.env.ML_SERVICE_TIMEOUT_MS, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultMs;
};

/**
 * Call Python /predict endpoint with single retry on transient Render cold-start 502/503 errors.
 */
const postMlPrediction = async (payload) => {
  const url = `${getMlServiceUrl()}/predict`;
  const timeout = getMlTimeoutMs(45000);
  try {
    return await axios.post(url, payload, { timeout });
  } catch (err) {
    const status = err.response?.status;
    const shouldRetry = status === 502 || status === 503 || err.code === 'ECONNRESET';
    if (!shouldRetry) throw err;
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return await axios.post(url, payload, { timeout });
  }
};

/**
 * Fetch Python /model-info telemetry.
 */
const fetchMlModelInfo = async () => {
  const url = `${getMlServiceUrl()}/model-info`;
  const timeout = getMlTimeoutMs(20000);
  return await axios.get(url, { timeout });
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
  isLocalMlUrl,
  getMlTimeoutMs,
  postMlPrediction,
  fetchMlModelInfo,
  warmUpMlService,
};
