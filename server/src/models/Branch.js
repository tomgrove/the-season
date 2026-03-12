const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Branch = sequelize.define('Branch', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  storyletId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'storylet_id',
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  requirements: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  cost: {
    type: DataTypes.JSONB,
    defaultValue: { calls: 1 },
  },
  challenge: {
    type: DataTypes.JSONB,
    allowNull: true,
  },
  successText: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  successEffects: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  failureText: {
    type: DataTypes.TEXT,
  },
  failureEffects: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  timestamps: true,
  underscored: true,
});

module.exports = Branch;
