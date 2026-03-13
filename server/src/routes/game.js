const express = require('express');
const { Player, Storylet, Branch, GameLog, Relationship, NPC } = require('../models');
const { authenticate } = require('../middleware/auth');
const { performSkillCheck } = require('../engine/skillCheck');
const { applyEffects } = require('../engine/applyEffects');
const { triggerEagerGeneration } = require('../engine/generateStorylet');
const models = require('../models');

const router = express.Router();
router.use(authenticate);

const VALID_LOCATIONS = [
  'assembly_rooms', 'pump_room', 'hartfield_park',
  'high_street', 'church', 'private_lodgings',
];

function meetsRequirements(player, requirements) {
  if (!requirements || Object.keys(requirements).length === 0) return true;
  for (const [key, condition] of Object.entries(requirements)) {
    const val = player[key] || 0;
    if (condition.min !== undefined && val < condition.min) return false;
    if (condition.max !== undefined && val > condition.max) return false;
  }
  return true;
}

function sanitizePlayer(player) {
  const { password, ...data } = player.toJSON();
  return data;
}

// POST /play — play a storylet branch
router.post('/play', async (req, res) => {
  try {
    const { storyletId, branchId } = req.body;
    if (!storyletId || !branchId) {
      return res.status(400).json({ error: 'storyletId and branchId are required' });
    }

    const player = await Player.findByPk(req.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const storylet = await Storylet.findByPk(storyletId, {
      include: [{ model: Branch }],
    });
    if (!storylet) {
      return res.status(404).json({ error: 'Storylet not found' });
    }

    const branch = storylet.Branches.find(b => b.id === branchId);
    if (!branch) {
      return res.status(404).json({ error: 'Branch not found in this storylet' });
    }

    // Verify location
    if (storylet.location !== player.currentLocation) {
      return res.status(400).json({ error: 'You are not at the right location for this storylet' });
    }

    // Verify requirements
    if (!meetsRequirements(player, storylet.requirements)) {
      return res.status(400).json({ error: 'You do not meet the storylet requirements' });
    }
    if (!meetsRequirements(player, branch.requirements)) {
      return res.status(400).json({ error: 'You do not meet the branch requirements' });
    }

    // Check and deduct costs
    const cost = branch.cost || {};
    const callsCost = cost.calls || 0;
    const fortuneCost = cost.fortune || 0;

    if (player.callsRemaining < callsCost) {
      return res.status(400).json({ error: 'Not enough calls remaining' });
    }
    if (player.fortune < fortuneCost) {
      return res.status(400).json({ error: 'Not enough fortune' });
    }

    player.callsRemaining -= callsCost;
    player.fortune -= fortuneCost;
    await player.save();

    // Skill check
    let roll = null;
    let outcome;
    let narrativeText;
    let effects;

    if (branch.challenge) {
      const result = performSkillCheck(player, branch.challenge);
      outcome = result.outcome;
      roll = result;
    } else {
      outcome = 'automatic';
    }

    if (outcome === 'success' || outcome === 'automatic') {
      narrativeText = branch.successText;
      effects = branch.successEffects || {};
    } else {
      narrativeText = branch.failureText || branch.successText;
      effects = branch.failureEffects || {};
    }

    // Apply effects
    const { qualityChanges, relationshipChanges } = await applyEffects(player, effects, models);

    // Log the action
    await GameLog.create({
      playerId: player.id,
      storyletId: storylet.id,
      branchId: branch.id,
      outcome,
      qualityChanges: { ...qualityChanges, ...relationshipChanges },
      narrativeText,
    });

    // Trigger eager generation for player's updated state (fire-and-forget)
    triggerEagerGeneration(player);

    res.json({
      outcome,
      narrativeText,
      roll,
      qualityChanges,
      relationshipChanges,
      player: sanitizePlayer(player),
    });
  } catch (err) {
    console.error('Play error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /move — move to a new location
router.post('/move', async (req, res) => {
  try {
    const { location } = req.body;
    if (!location) {
      return res.status(400).json({ error: 'location is required' });
    }
    if (!VALID_LOCATIONS.includes(location)) {
      return res.status(400).json({ error: `Invalid location. Valid locations: ${VALID_LOCATIONS.join(', ')}` });
    }

    const player = await Player.findByPk(req.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    if (player.callsRemaining < 1) {
      return res.status(400).json({ error: 'Not enough calls remaining to travel' });
    }

    player.callsRemaining -= 1;
    player.currentLocation = location;
    await player.save();

    // Trigger eager generation at the new location (fire-and-forget)
    triggerEagerGeneration(player);

    res.json({ player: sanitizePlayer(player) });
  } catch (err) {
    console.error('Move error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /log — recent game log entries
router.get('/log', async (req, res) => {
  try {
    const logs = await GameLog.findAll({
      where: { playerId: req.playerId },
      include: [
        { model: Storylet, attributes: ['id', 'title'] },
        { model: Branch, attributes: ['id', 'title'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    res.json({ logs });
  } catch (err) {
    console.error('Get log error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
