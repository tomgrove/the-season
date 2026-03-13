const VALID_QUALITIES = [
  'reputation', 'wit', 'sensibility', 'prudence', 'fortune',
  'scandal', 'influence', 'accomplishment', 'mystery',
];

const VALID_RELATIONSHIP_DIMS = ['regard', 'intimacy', 'obligation', 'romanticInterest'];

const EFFECT_BOUNDS = {
  qualityDelta: { min: -5, max: 8 },
  fortuneDelta: { min: -10, max: 20 },
  relationshipDelta: { min: -5, max: 10 },
  callsCost: { min: 1, max: 2 },
  fortuneCost: { min: 0, max: 15 },
  challengeDifficulty: { min: 15, max: 50 },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function validateAndClampEffects(effects, validNpcNames) {
  if (!effects || typeof effects !== 'object') return {};

  const clamped = {};

  for (const [key, value] of Object.entries(effects)) {
    if (key === 'relationships') {
      if (typeof value !== 'object') continue;
      const clampedRels = {};
      for (const [npcName, dims] of Object.entries(value)) {
        if (!validNpcNames.includes(npcName)) continue;
        if (typeof dims !== 'object') continue;
        const clampedDims = {};
        for (const [dim, delta] of Object.entries(dims)) {
          if (!VALID_RELATIONSHIP_DIMS.includes(dim)) continue;
          if (typeof delta !== 'number') continue;
          clampedDims[dim] = clamp(delta, EFFECT_BOUNDS.relationshipDelta.min, EFFECT_BOUNDS.relationshipDelta.max);
        }
        if (Object.keys(clampedDims).length > 0) {
          clampedRels[npcName] = clampedDims;
        }
      }
      if (Object.keys(clampedRels).length > 0) {
        clamped.relationships = clampedRels;
      }
    } else if (key === 'storyQualities') {
      if (typeof value !== 'object') continue;
      const clampedSq = {};
      for (const [sqKey, sqVal] of Object.entries(value)) {
        if (typeof sqVal === 'number' && sqVal >= 0 && sqVal <= 10) {
          clampedSq[sqKey] = sqVal;
        }
      }
      if (Object.keys(clampedSq).length > 0) {
        clamped.storyQualities = clampedSq;
      }
    } else if (key === 'fortune') {
      if (typeof value !== 'number') continue;
      clamped.fortune = clamp(value, EFFECT_BOUNDS.fortuneDelta.min, EFFECT_BOUNDS.fortuneDelta.max);
    } else if (VALID_QUALITIES.includes(key)) {
      if (typeof value !== 'number') continue;
      clamped[key] = clamp(value, EFFECT_BOUNDS.qualityDelta.min, EFFECT_BOUNDS.qualityDelta.max);
    }
    // Unknown keys are silently dropped
  }

  return clamped;
}

function validateBranch(branch, validNpcNames) {
  const errors = [];

  if (!branch.title || typeof branch.title !== 'string') {
    errors.push('Branch missing title');
  }
  if (!branch.successText || typeof branch.successText !== 'string') {
    errors.push('Branch missing successText');
  }

  // Clamp cost
  const cost = { calls: 1 };
  if (branch.cost && typeof branch.cost === 'object') {
    cost.calls = clamp(branch.cost.calls || 1, EFFECT_BOUNDS.callsCost.min, EFFECT_BOUNDS.callsCost.max);
    if (branch.cost.fortune && typeof branch.cost.fortune === 'number') {
      cost.fortune = clamp(branch.cost.fortune, EFFECT_BOUNDS.fortuneCost.min, EFFECT_BOUNDS.fortuneCost.max);
    }
  }

  // Validate challenge
  let challenge = null;
  if (branch.challenge && typeof branch.challenge === 'object') {
    const ch = branch.challenge;
    if (VALID_QUALITIES.includes(ch.quality) && typeof ch.difficulty === 'number') {
      challenge = {
        quality: ch.quality,
        difficulty: clamp(ch.difficulty, EFFECT_BOUNDS.challengeDifficulty.min, EFFECT_BOUNDS.challengeDifficulty.max),
        type: ch.type === 'narrow' ? 'narrow' : 'broad',
      };
      if (challenge.type === 'narrow') {
        challenge.min = typeof ch.min === 'number' ? ch.min : 10;
        challenge.max = typeof ch.max === 'number' ? ch.max : 50;
      }
    }
  }

  // Clamp effects
  const successEffects = validateAndClampEffects(branch.successEffects, validNpcNames);
  const failureEffects = validateAndClampEffects(branch.failureEffects, validNpcNames);

  return {
    errors,
    branch: {
      title: branch.title || 'An unexpected choice',
      description: branch.description || null,
      cost,
      challenge,
      successText: branch.successText || 'Something happens.',
      successEffects,
      failureText: branch.failureText || branch.successText || 'Something happens, though not as you hoped.',
      failureEffects,
      sortOrder: 0,
    },
  };
}

/**
 * Validates and clamps a generated storylet JSON object.
 * Returns { valid, storylet, errors }.
 */
function validateGenerated(storyletJson, context) {
  const errors = [];
  const validNpcNames = (context.npcsHere || []).map(n => n.name);

  if (!storyletJson || typeof storyletJson !== 'object') {
    return { valid: false, storylet: null, errors: ['Response is not a valid object'] };
  }

  // Validate top-level fields
  if (!storyletJson.title || typeof storyletJson.title !== 'string') {
    errors.push('Missing or invalid title');
  }
  if (!storyletJson.description || typeof storyletJson.description !== 'string') {
    errors.push('Missing or invalid description');
  }

  // Force location to match context
  const location = context.location.id;

  // Validate branches
  if (!Array.isArray(storyletJson.branches) || storyletJson.branches.length < 2) {
    errors.push('Must have at least 2 branches');
    return { valid: false, storylet: null, errors };
  }

  // Cap at 3 branches
  const rawBranches = storyletJson.branches.slice(0, 3);
  const validatedBranches = [];
  for (let i = 0; i < rawBranches.length; i++) {
    const { errors: branchErrors, branch } = validateBranch(rawBranches[i], validNpcNames);
    if (branchErrors.length > 0) {
      errors.push(...branchErrors.map(e => `Branch ${i}: ${e}`));
    }
    branch.sortOrder = i + 1;
    validatedBranches.push(branch);
  }

  // Validate requirements — strip any that reference unknown qualities/flags
  let requirements = {};
  if (storyletJson.requirements && typeof storyletJson.requirements === 'object') {
    for (const [key, condition] of Object.entries(storyletJson.requirements)) {
      if (VALID_QUALITIES.includes(key) && typeof condition === 'object') {
        requirements[key] = {};
        if (typeof condition.min === 'number') requirements[key].min = condition.min;
        if (typeof condition.max === 'number') requirements[key].max = condition.max;
      } else if (key === 'origin') {
        requirements[key] = condition;
      } else if (typeof condition === 'boolean') {
        // Story quality flag check
        requirements[key] = condition;
      }
    }
  }

  if (errors.some(e => e.startsWith('Missing'))) {
    return { valid: false, storylet: null, errors };
  }

  return {
    valid: true,
    errors,
    storylet: {
      title: storyletJson.title,
      description: storyletJson.description,
      location,
      requirements,
      isRepeatable: typeof storyletJson.isRepeatable === 'boolean' ? storyletJson.isRepeatable : true,
      sortOrder: 100, // generated storylets sort after authored ones
      generated: true,
      branches: validatedBranches,
    },
  };
}

module.exports = { validateGenerated, EFFECT_BOUNDS };
