const express = require('express');
const { Player, Relationship, NPC } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

const MAX_CALLS = 20;
const CALL_REFRESH_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes

// GET / — current player state
router.get('/', async (req, res) => {
  try {
    const player = await Player.findByPk(req.playerId, {
      attributes: { exclude: ['password'] },
    });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    res.json({ player });
  } catch (err) {
    console.error('Get player error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /relationships — all relationships with NPC details
router.get('/relationships', async (req, res) => {
  try {
    const relationships = await Relationship.findAll({
      where: { playerId: req.playerId },
      include: [{ model: NPC }],
    });
    res.json({ relationships });
  } catch (err) {
    console.error('Get relationships error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /refresh-calls — regenerate calls based on elapsed time
router.post('/refresh-calls', async (req, res) => {
  try {
    const player = await Player.findByPk(req.playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const now = new Date();
    const elapsed = now.getTime() - new Date(player.callsLastRefresh).getTime();
    const newCalls = Math.floor(elapsed / CALL_REFRESH_INTERVAL_MS);

    if (newCalls > 0) {
      player.callsRemaining = Math.min(player.callsRemaining + newCalls, MAX_CALLS);
      player.callsLastRefresh = now;
      await player.save();
    }

    const { password, ...playerData } = player.toJSON();
    res.json({ player: playerData });
  } catch (err) {
    console.error('Refresh calls error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
