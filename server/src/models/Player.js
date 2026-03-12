const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Player = sequelize.define('Player', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    validate: { isEmail: true },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  displayName: {
    type: DataTypes.STRING,
  },
  origin: {
    type: DataTypes.ENUM('heiress', 'second_son', 'poor_relation', 'newcomer'),
    allowNull: false,
  },
  reputation: {
    type: DataTypes.INTEGER,
    defaultValue: 20,
  },
  wit: {
    type: DataTypes.INTEGER,
    defaultValue: 25,
  },
  sensibility: {
    type: DataTypes.INTEGER,
    defaultValue: 25,
  },
  prudence: {
    type: DataTypes.INTEGER,
    defaultValue: 25,
  },
  fortune: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
  },
  scandal: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  influence: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  accomplishment: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  mystery: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
  },
  callsRemaining: {
    type: DataTypes.INTEGER,
    defaultValue: 20,
  },
  callsLastRefresh: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  currentLocation: {
    type: DataTypes.STRING,
    defaultValue: 'assembly_rooms',
  },
  storyQualities: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
}, {
  timestamps: true,
  underscored: true,
});

module.exports = Player;
