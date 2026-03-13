const express = require('express');
const { Player, Storylet, Branch, Relationship, NPC, GameLog } = require('../models');
const { authenticate } = require('../middleware/auth');
const { filterStorylets } = require('../engine/storyletFilter');
const { generateStoryletsForPlayer, stateFingerprint } = require('../engine/generateStorylet');
const { llmClient } = require('../services/llmClient');

const router = express.Router();
router.use(authenticate);

const LOCATIONS = [
  { id: 'assembly_rooms', name: 'The Assembly Rooms', description: 'The beating heart of Hartfield society. Here, reputations are made and unmade between dances.' },
  { id: 'pump_room', name: 'The Pump Room', description: 'Where the fashionable gather to take the waters, exchange gossip, and see who is seen with whom.' },
  { id: 'hartfield_park', name: 'Hartfield Park', description: 'Rolling green lawns and shaded walks — ideal for chance encounters and private conversations.' },
  { id: 'high_street', name: 'The High Street', description: 'Shops, lending libraries, and the ever-present possibility of running into someone one would rather avoid.' },
  { id: 'church', name: 'St. Mary\'s Church', description: 'A place of worship, reflection, and carefully observed pew hierarchies.' },
  { id: 'private_lodgings', name: 'Your Lodgings', description: 'A quiet refuge from the social whirl. Letters may be written, plans may be hatched.' },
];

function meetsRequirements(player, requirements) {
  if (!requirements || Object.keys(requirements).length === 0) return true;
  const sq = player.storyQualities || {};
  for (const [key, condition] of Object.entries(requirements)) {
    // Origin check
    if (key === 'origin') {
      if (Array.isArray(condition)) {
        if (!condition.includes(player.origin)) return false;
      } else {
        if (player.origin !== condition) return false;
      }
      continue;
    }
    // Story quality boolean checks
    if (condition === true) { if (!sq[key] && !player[key]) return false; continue; }
    if (condition === false) { if (sq[key] || player[key]) return false; continue; }
    // Numeric checks (player quality or story quality)
    const val = player[key] || sq[key] || 0;
    if (condition.min !== undefined && val < condition.min) return false;
    if (condition.max !== undefined && val > condition.max) return false;
  }
  return true;
}

// GET / — available storylets at player's current location
router.get('/', async (req, res) => {
  try {
    const player = await Player.findByPk(req.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // If LLM is available and we don't have enough cached generated storylets,
    // generate on-demand (this handles the first visit to a location)
    if (llmClient.isAvailable()) {
      try {
        await generateStoryletsForPlayer(player);
      } catch (err) {
        console.warn('On-demand generation failed (non-blocking):', err.message);
      }
    }

    const storylets = await Storylet.findAll({
      where: { location: player.currentLocation },
      include: [{ model: Branch, order: [['sortOrder', 'ASC']] }],
      order: [['sortOrder', 'ASC']],
    });

    const relationships = await Relationship.findAll({
      where: { playerId: player.id },
      include: [{ model: NPC }],
    });

    // Find storylets this player has already played (for non-repeatable filtering)
    const playedLogs = await GameLog.findAll({
      where: { playerId: player.id },
      attributes: ['storyletId'],
      group: ['storyletId'],
    });
    const playedStoryletIds = new Set(playedLogs.map(log => log.storyletId));

    const filtered = filterStorylets(storylets, player, relationships, playedStoryletIds);

    // Also filter branches by their requirements
    const result = filtered.map(storylet => {
      const s = storylet.toJSON();
      s.Branches = (s.Branches || []).filter(branch =>
        meetsRequirements(player, branch.requirements)
      );
      return s;
    });

    res.json({ storylets: result });
  } catch (err) {
    console.error('Get storylets error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /locations — available locations
router.get('/locations', (_req, res) => {
  res.json({ locations: LOCATIONS });
});

module.exports = router;
