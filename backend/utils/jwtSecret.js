/**
 * Resolve the JWT signing secret safely.
 * Production requires an explicit JWT_SECRET environment variable.
 */
const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }

  return 'agrofert_dev_only_jwt_secret';
};

module.exports = { getJwtSecret };
