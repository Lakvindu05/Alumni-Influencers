const crypto = require('crypto');
const { ApiKey, ApiLog } = require('../models');

function jsonError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    errors
  });
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

const VALID_ROLES = ['read:alumni', 'read:analytics', 'read:alumni_of_day', 'read:donations', 'read:bids'];

function generateRawApiKey() {
  return crypto.randomBytes(32).toString('hex');
}

async function createApiKey(req, res) {
  try {
    const userId = req.session.user.id;
    const { name, client_type, roles } = req.body;

    const cleanedName = String(name || '').trim();
    const cleanedClientType = String(client_type || '').trim();

    if (!cleanedName || !cleanedClientType) {
      return jsonError(res, 400, 'Name and client_type are required.');
    }

    const rawRoles = Array.isArray(roles) ? roles : [];
    const validatedRoles = rawRoles.filter(r => VALID_ROLES.includes(r));

    if (validatedRoles.length === 0) {
      return jsonError(res, 400, `At least one valid role is required. Valid roles: ${VALID_ROLES.join(', ')}`);
    }

    const rawApiKey = generateRawApiKey();
    const keyHash = hashToken(rawApiKey);

    const apiKey = await ApiKey.create({
      user_id: userId,
      name: cleanedName,
      client_type: cleanedClientType,
      key_hash: keyHash,
      roles: validatedRoles
    });

    return res.status(201).json({
      success: true,
      message: 'API key created successfully.',
      data: {
        api_key: {
          id: apiKey.id,
          name: apiKey.name,
          client_type: apiKey.client_type,
          roles: apiKey.roles,
          is_revoked: apiKey.is_revoked,
          created_on: apiKey.created_on,
          token: rawApiKey
        }
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to create API key.', {
      server: error.message
    });
  }
}

async function listMyApiKeys(req, res) {
  try {
    const userId = req.session.user.id;

    const keys = await ApiKey.findAll({
      where: { user_id: userId },
      order: [['created_on', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      message: 'API keys retrieved successfully.',
      data: {
        api_keys: keys.map((key) => ({
          id: key.id,
          name: key.name,
          client_type: key.client_type,
          roles: key.roles,
          is_revoked: key.is_revoked,
          created_on: key.created_on,
          revoked_on: key.revoked_on
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve API keys.', {
      server: error.message
    });
  }
}

async function revokeApiKey(req, res) {
  try {
    const userId = req.session.user.id;
    const keyId = parseInt(req.params.id, 10);

    if (!keyId || Number.isNaN(keyId)) {
      return jsonError(res, 400, 'A valid API key id is required.');
    }

    const apiKey = await ApiKey.findOne({
      where: {
        id: keyId,
        user_id: userId
      }
    });

    if (!apiKey) {
      return jsonError(res, 404, 'API key not found.');
    }

    if (apiKey.is_revoked) {
      return res.status(200).json({
        success: true,
        message: 'API key is already revoked.'
      });
    }

    await apiKey.update({
      is_revoked: true,
      revoked_on: new Date()
    });

    return res.status(200).json({
      success: true,
      message: 'API key revoked successfully.'
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to revoke API key.', {
      server: error.message
    });
  }
}

async function getMyApiUsage(req, res) {
  try {
    const userId = req.session.user.id;

    const keys = await ApiKey.findAll({
      where: { user_id: userId },
      include: [
        {
          model: ApiLog,
          as: 'logs'
        }
      ],
      order: [['created_on', 'DESC']]
    });

    const usage = keys.map((key) => ({
      id: key.id,
      name: key.name,
      client_type: key.client_type,
      roles: key.roles,
      is_revoked: key.is_revoked,
      created_on: key.created_on,
      revoked_on: key.revoked_on,
      usage_count: key.logs.length,
      logs: key.logs
    }));

    return res.status(200).json({
      success: true,
      message: 'API usage retrieved successfully.',
      data: {
        api_keys: usage
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve API usage.', {
      server: error.message
    });
  }
}

module.exports = {
  createApiKey,
  listMyApiKeys,
  revokeApiKey,
  getMyApiUsage
};