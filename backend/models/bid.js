const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Bid = sequelize.define(
  'Bid',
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
    auction_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    bid_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'losing'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    created_on: {
      type: DataTypes.DATE
    },
    updated_on: {
      type: DataTypes.DATE
    }
  },
  {
    tableName: 'bids',
    timestamps: false
  }
);

const FeaturedHistory = sequelize.define(
  'FeaturedHistory',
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
    bid_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    bid_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    auction_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    featured_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    created_on: {
      type: DataTypes.DATE
    }
  },
  {
    tableName: 'featured_history',
    timestamps: false
  }
);

const AlumniEvent = sequelize.define(
  'AlumniEvent',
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
    event_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    event_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    grants_extra_feature_slot: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    tableName: 'alumni_events',
    timestamps: false
  }
);

module.exports = {
  Bid,
  FeaturedHistory,
  AlumniEvent
};