const crypto = require('crypto');
const { ApiKey, ApiLog } = require('../models');

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function generateRawApiKey() {
  return crypto.randomBytes(32).toString('hex');
}

async function createKey(userId, { name, client_type }) {
  const cleanedName = String(name || '').trim();
  const cleanedType = String(client_type || '').trim();

  if (!cleanedName || !cleanedType) {
    throw Object.assign(new Error('Name and client_type are required.'), { status: 400 });
  }

  const rawKey = generateRawApiKey();
  const apiKey = await ApiKey.create({
    user_id: userId,
    name: cleanedName,
    client_type: cleanedType,
    key_hash: hashToken(rawKey)
  });

  return {
    id: apiKey.id,
    name: apiKey.name,
    client_type: apiKey.client_type,
    is_revoked: apiKey.is_revoked,
    created_on: apiKey.created_on,
    token: rawKey
  };
}

async function listKeys(userId) {
  const keys = await ApiKey.findAll({
    where: { user_id: userId },
    order: [['created_on', 'DESC']]
  });

  return keys.map(k => ({
    id: k.id,
    name: k.name,
    client_type: k.client_type,
    is_revoked: k.is_revoked,
    created_on: k.created_on,
    revoked_on: k.revoked_on
  }));
}

async function revokeKey(userId, keyId) {
  const id = parseInt(keyId, 10);
  if (!id || Number.isNaN(id)) throw Object.assign(new Error('A valid API key id is required.'), { status: 400 });

  const apiKey = await ApiKey.findOne({ where: { id, user_id: userId } });
  if (!apiKey) throw Object.assign(new Error('API key not found.'), { status: 404 });
  if (apiKey.is_revoked) return;

  await apiKey.update({ is_revoked: true, revoked_on: new Date() });
}

async function getUsage(userId) {
  const keys = await ApiKey.findAll({
    where: { user_id: userId },
    include: [{ model: ApiLog, as: 'logs' }],
    order: [['created_on', 'DESC']]
  });

  return keys.map(k => ({
    id: k.id,
    name: k.name,
    client_type: k.client_type,
    is_revoked: k.is_revoked,
    created_on: k.created_on,
    revoked_on: k.revoked_on,
    usage_count: k.logs.length,
    logs: k.logs
  }));
}

module.exports = { createKey, listKeys, revokeKey, getUsage };
