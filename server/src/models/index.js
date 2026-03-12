const sequelize = require('../database');
const Player = require('./Player');
const NPC = require('./NPC');
const Relationship = require('./Relationship');
const Storylet = require('./Storylet');
const Branch = require('./Branch');
const GameLog = require('./GameLog');

// Player <-> Relationship <-> NPC
Player.hasMany(Relationship, { foreignKey: 'player_id' });
Relationship.belongsTo(Player, { foreignKey: 'player_id' });

NPC.hasMany(Relationship, { foreignKey: 'npc_id' });
Relationship.belongsTo(NPC, { foreignKey: 'npc_id' });

// Storylet <-> Branch
Storylet.hasMany(Branch, { foreignKey: 'storylet_id' });
Branch.belongsTo(Storylet, { foreignKey: 'storylet_id' });

// GameLog associations
Player.hasMany(GameLog, { foreignKey: 'player_id' });
GameLog.belongsTo(Player, { foreignKey: 'player_id' });

Storylet.hasMany(GameLog, { foreignKey: 'storylet_id' });
GameLog.belongsTo(Storylet, { foreignKey: 'storylet_id' });

Branch.hasMany(GameLog, { foreignKey: 'branch_id' });
GameLog.belongsTo(Branch, { foreignKey: 'branch_id' });

module.exports = {
  sequelize,
  Player,
  NPC,
  Relationship,
  Storylet,
  Branch,
  GameLog,
};
