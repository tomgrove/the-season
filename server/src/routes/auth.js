const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Player } = require('../models');

const router = express.Router();

const VALID_ORIGINS = ['heiress', 'second_son', 'poor_relation', 'newcomer'];

const ORIGIN_QUALITIES = {
  heiress:       { reputation: 40, wit: 20, sensibility: 30, prudence: 20, fortune: 80 },
  second_son:    { reputation: 30, wit: 35, sensibility: 25, prudence: 25, fortune: 20 },
  poor_relation: { reputation: 15, wit: 25, sensibility: 35, prudence: 30, fortune: 5 },
  newcomer:      { reputation: 20, wit: 30, sensibility: 30, prudence: 25, fortune: 40 },
};

function playerResponse(player) {
  const { password, ...rest } = player.toJSON();
  return rest;
}

function generateToken(player) {
  return jwt.sign({ playerId: player.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /signup
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password, displayName, origin } = req.body;

    if (!username || !email || !password || !origin) {
      return res.status(400).json({ error: 'username, email, password, and origin are required' });
    }

    if (!VALID_ORIGINS.includes(origin)) {
      return res.status(400).json({ error: `origin must be one of: ${VALID_ORIGINS.join(', ')}` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const qualities = ORIGIN_QUALITIES[origin];

    const player = await Player.create({
      username,
      email,
      password: hashedPassword,
      displayName: displayName || username,
      origin,
      ...qualities,
    });

    const token = generateToken(player);
    res.status(201).json({ token, player: playerResponse(player) });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const player = await Player.findOne({ where: { email } });
    if (!player) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, player.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(player);
    res.json({ token, player: playerResponse(player) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
