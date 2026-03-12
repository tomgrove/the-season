const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const NPC = sequelize.define('NPC', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
  },
  description: {
    type: DataTypes.TEXT,
  },
  personalityTraits: {
    type: DataTypes.JSONB,
  },
  defaultLocation: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: true,
  underscored: true,
});

module.exports = NPC;
