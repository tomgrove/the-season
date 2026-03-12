const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const GameLog = sequelize.define('GameLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  playerId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'player_id',
  },
  storyletId: {
    type: DataTypes.UUID,
    field: 'storylet_id',
  },
  branchId: {
    type: DataTypes.UUID,
    field: 'branch_id',
  },
  outcome: {
    type: DataTypes.ENUM('success', 'failure', 'automatic'),
  },
  qualityChanges: {
    type: DataTypes.JSONB,
  },
  narrativeText: {
    type: DataTypes.TEXT,
  },
}, {
  timestamps: true,
  underscored: true,
});

module.exports = GameLog;
