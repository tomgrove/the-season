const QUALITY_RANGES = {
  reputation: { min: 0, max: 100 },
  wit: { min: 0, max: 100 },
  sensibility: { min: 0, max: 100 },
  prudence: { min: 0, max: 100 },
  fortune: { min: 0, max: 999 },
  scandal: { min: 0, max: 100 },
  influence: { min: 0, max: 100 },
  accomplishment: { min: 0, max: 100 },
  mystery: { min: 0, max: 100 },
};

const RELATIONSHIP_RANGES = {
  regard: { min: 0, max: 100 },
  intimacy: { min: 0, max: 100 },
  obligation: { min: -10, max: 10 },
  romanticInterest: { min: 0, max: 100 },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Apply effects from a storylet branch outcome to the player and their relationships.
 */
async function applyEffects(player, effects, models) {
  if (!effects || Object.keys(effects).length === 0) {
    return { qualityChanges: {}, relationshipChanges: {} };
  }

  const qualityChanges = {};
  const relationshipChanges = {};

  for (const [key, value] of Object.entries(effects)) {
    if (key === 'relationships') {
      for (const [npcName, changes] of Object.entries(value)) {
        const npc = await models.NPC.findOne({ where: { name: npcName } });
        if (!npc) continue;

        const [relationship] = await models.Relationship.findOrCreate({
          where: { playerId: player.id, npcId: npc.id },
          defaults: { playerId: player.id, npcId: npc.id },
        });

        const npcChanges = {};
        for (const [dim, delta] of Object.entries(changes)) {
          const range = RELATIONSHIP_RANGES[dim];
          if (!range) continue;
          const oldVal = relationship[dim] || 0;
          const newVal = clamp(oldVal + delta, range.min, range.max);
          relationship[dim] = newVal;
          npcChanges[dim] = { from: oldVal, to: newVal, delta };
        }

        await relationship.save();
        relationshipChanges[npcName] = npcChanges;
      }
    } else if (QUALITY_RANGES[key]) {
      const range = QUALITY_RANGES[key];
      const oldVal = player[key] || 0;
      const newVal = clamp(oldVal + value, range.min, range.max);
      player[key] = newVal;
      qualityChanges[key] = { from: oldVal, to: newVal, delta: value };
    } else if (key === 'storyQualities') {
      // Merge story quality flags: e.g. { "awkward_introduction": 1 }
      const sq = { ...(player.storyQualities || {}), ...value };
      player.storyQualities = sq;
      for (const [sqKey, sqVal] of Object.entries(value)) {
        qualityChanges[`story:${sqKey}`] = { from: 0, to: sqVal, delta: sqVal };
      }
    }
  }

  await player.save();
  return { qualityChanges, relationshipChanges };
}

module.exports = { applyEffects };
