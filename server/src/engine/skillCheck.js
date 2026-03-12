/**
 * Perform a skill check against a player's qualities.
 * - 'broad': random roll + quality vs difficulty (higher = easier)
 * - 'narrow': quality must fall within a specific range
 */
function performSkillCheck(player, challenge) {
  if (!challenge) {
    return { outcome: 'automatic', roll: null };
  }

  const playerValue = player[challenge.quality] || 0;

  if (challenge.type === 'broad') {
    const roll = Math.floor(Math.random() * 100) + 1 + playerValue;
    const success = roll > challenge.difficulty;
    return {
      outcome: success ? 'success' : 'failure',
      roll,
      required: challenge.difficulty,
      playerValue,
    };
  }

  if (challenge.type === 'narrow') {
    const success = playerValue >= challenge.min && playerValue <= challenge.max;
    return {
      outcome: success ? 'success' : 'failure',
      roll: null,
      required: { min: challenge.min, max: challenge.max },
      playerValue,
    };
  }

  return { outcome: 'automatic', roll: null };
}

module.exports = { performSkillCheck };
