const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ApiKey = sequelize.define(
  'ApiKey',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    key_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    client_type: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    is_revoked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    created_on: {
      type: DataTypes.DATE
    },
    revoked_on: {
      type: DataTypes.DATE,
      allowNull: true
    },
    roles: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    }
  },
  {
    tableName: 'api_keys',
    timestamps: false
  }
);

const ApiLog = sequelize.define(
  'ApiLog',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    api_key_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    endpoint: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    http_method: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    status_code: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    used_on: {
      type: DataTypes.DATE
    }
  },
  {
    tableName: 'api_logs',
    timestamps: false
  }
);

module.exports = {
  ApiKey,
  ApiLog
};