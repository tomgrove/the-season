const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Relationship = sequelize.define('Relationship', {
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
  npcId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'npc_id',
  },
  regard: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  intimacy: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  obligation: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  romanticInterest: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['player_id', 'npc_id'],
    },
  ],
});

module.exports = Relationship;
