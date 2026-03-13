const PLAYER_QUALITIES = [
  'reputation', 'wit', 'sensibility', 'prudence', 'fortune',
  'scandal', 'influence', 'accomplishment', 'mystery',
];

/**
 * Filter storylets to those the player qualifies for based on requirements.
 * Also removes non-repeatable storylets the player has already completed.
 *
 * Requirement formats:
 *   { "reputation": { "min": 10 } }           - player quality minimum
 *   { "scandal": { "max": 20 } }              - player quality maximum
 *   { "met_lady_ashworth": true }              - player has met NPC (relationship exists)
 *   { "relationship_lady_ashworth_regard": { "min": 30 } } - relationship dimension check
 */
function filterStorylets(storylets, player, relationships, playedStoryletIds = new Set()) {
  const relationshipMap = {};
  for (const rel of relationships) {
    if (rel.NPC) {
      relationshipMap[rel.NPC.name] = rel;
    }
  }

  return storylets.filter(storylet => {
    // Remove non-repeatable storylets the player has already played
    if (!storylet.isRepeatable && playedStoryletIds.has(storylet.id)) return false;

    const reqs = storylet.requirements;
    if (!reqs || Object.keys(reqs).length === 0) return true;

    for (const [key, condition] of Object.entries(reqs)) {
      // Origin check: "origin": "companion" or "origin": ["heiress", "newcomer"]
      if (key === 'origin') {
        if (Array.isArray(condition)) {
          if (!condition.includes(player.origin)) return false;
        } else {
          if (player.origin !== condition) return false;
        }
        continue;
      }

      // "met_<npc_name>" — check that a relationship exists
      if (key.startsWith('met_')) {
        const npcName = key.slice(4);
        if (condition === true && !relationshipMap[npcName]) return false;
        if (condition === false && relationshipMap[npcName]) return false;
        continue;
      }

      // "relationship_<npc_name>_<dimension>" — check relationship dimension
      if (key.startsWith('relationship_')) {
        const parts = key.slice('relationship_'.length);
        const lastUnderscore = parts.lastIndexOf('_');
        const npcName = parts.slice(0, lastUnderscore);
        const dimension = parts.slice(lastUnderscore + 1);

        const rel = relationshipMap[npcName];
        if (!rel) return false;

        const val = rel[dimension] || 0;
        if (condition.min !== undefined && val < condition.min) return false;
        if (condition.max !== undefined && val > condition.max) return false;
        continue;
      }

      // Player quality check
      if (PLAYER_QUALITIES.includes(key)) {
        const val = player[key] || 0;
        if (condition.min !== undefined && val < condition.min) return false;
        if (condition.max !== undefined && val > condition.max) return false;
        continue;
      }

      // Story quality check (e.g. "awkward_introduction": true/false or {"min":1})
      const storyQualities = player.storyQualities || {};
      const sqVal = storyQualities[key];
      if (condition === true && !sqVal) return false;
      if (condition === false && sqVal) return false;
      if (typeof condition === 'object') {
        const numVal = sqVal || 0;
        if (condition.min !== undefined && numVal < condition.min) return false;
        if (condition.max !== undefined && numVal > condition.max) return false;
      }
    }

    return true;
  });
}

module.exports = { filterStorylets };
