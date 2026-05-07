const crypto = require('crypto');
const { ApiKey, ApiLog } = require('../models');

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

async function logApiUsage(apiKeyId, req, statusCode) {
  try {
    await ApiLog.create({
      api_key_id: apiKeyId,
      endpoint: req.originalUrl,
      http_method: req.method,
      status_code: statusCode
    });
  } catch (error) {
    console.error('Failed to log API usage:', error.message);
  }
}

async function requireApiKey(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Bearer token is required.'
      });
    }

    const rawToken = authHeader.replace('Bearer ', '').trim();

    if (!rawToken) {
      return res.status(401).json({
        success: false,
        message: 'Bearer token is required.'
      });
    }

    const keyHash = hashToken(rawToken);

    const apiKey = await ApiKey.findOne({
      where: {
        key_hash: keyHash,
        is_revoked: false
      }
    });

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or revoked API key.'
      });
    }

    req.apiKey = apiKey;

    const originalJson = res.json.bind(res);
    res.json = function patchedJson(body) {
      logApiUsage(apiKey.id, req, res.statusCode);
      return originalJson(body);
    };

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to validate API key.',
      errors: {
        server: error.message
      }
    });
  }
}

function requireRole(role) {
  return function (req, res, next) {
    const roles = req.apiKey && req.apiKey.roles;
    if (!Array.isArray(roles) || !roles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. This API key does not have the required role: ${role}`
      });
    }
    next();
  };
}

module.exports = {
  requireApiKey,
  requireRole
};