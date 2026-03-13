const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Storylet = sequelize.define('Storylet', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  requirements: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  isRepeatable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  generated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  generationContext: {
    type: DataTypes.JSONB,
    allowNull: true,
  },
}, {
  timestamps: true,
  underscored: true,
});

module.exports = Storylet;
