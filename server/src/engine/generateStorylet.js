const { llmClient } = require('../services/llmClient');
const { validateGenerated } = require('./validateGenerated');
const { Storylet, Branch, NPC, Relationship, GameLog } = require('../models');
const sequelize = require('../database');
const { Op } = require('sequelize');
const crypto = require('crypto');

const LOCATIONS = {
  assembly_rooms: { id: 'assembly_rooms', name: 'The Assembly Rooms', description: 'The beating heart of Hartfield society. Here, reputations are made and unmade between dances.' },
  pump_room: { id: 'pump_room', name: 'The Pump Room', description: 'Where the fashionable gather to take the waters, exchange gossip, and see who is seen with whom.' },
  hartfield_park: { id: 'hartfield_park', name: 'Hartfield Park', description: 'Rolling green lawns and shaded walks — ideal for chance encounters and private conversations.' },
  high_street: { id: 'high_street', name: 'The High Street', description: 'Shops, lending libraries, and the ever-present possibility of running into someone one would rather avoid.' },
  church: { id: 'church', name: "St. Mary's Church", description: 'A place of worship, reflection, and carefully observed pew hierarchies.' },
  private_lodgings: { id: 'private_lodgings', name: 'Your Lodgings', description: 'A quiet refuge from the social whirl. Letters may be written, plans may be hatched.' },
};

const MAX_GENERATED = parseInt(process.env.LLM_MAX_GENERATED_PER_LOCATION, 10) || 2;

// ── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are the narrator of "The Season," a narrative RPG set in Regency-era England inspired by Jane Austen and Fallen London.

VOICE: Wry, literate, Austenian. Narrate in second person ("you"). Favour irony over melodrama. Dialogue should feel period-appropriate but accessible. Sentences should be elegant and occasionally sardonic.

TASK: Generate a single storylet — a narrative situation with 2-3 branching choices — for the player at their current location. The storylet must feel like a natural event at this place given the player's current social standing, relationships, and recent history.

Return ONLY valid JSON matching this exact structure (no commentary, no markdown fences):
{
  "title": "string — evocative, 3-7 words",
  "description": "string — 1-2 sentences setting the scene",
  "requirements": {},
  "isRepeatable": "boolean — true or false (see REPEATABILITY below)",
  "branches": [
    {
      "title": "string — the player's choice, 4-10 words",
      "cost": { "calls": 1, "fortune": 0 },
      "challenge": { "quality": "wit", "difficulty": 30, "type": "broad" },
      "successText": "string — 2-4 sentences of vivid prose",
      "successEffects": {},
      "failureText": "string — 2-4 sentences of vivid prose",
      "failureEffects": {}
    }
  ]
}

EFFECTS FORMAT:
{
  "reputation": 3,
  "scandal": -1,
  "relationships": {
    "NPC Name": { "regard": 5, "intimacy": 3 }
  },
  "storyQualities": {
    "flag_name_snake_case": 1
  }
}

EFFECTS BOUNDS (per branch — the server will reject violations):
  Quality deltas:      -5 to +8 per quality per branch
  Fortune in cost:     0 to 15
  Fortune in effects:  -10 to +20
  Relationship deltas: -5 to +10 per dimension per NPC
  Calls in cost:       1 or 2
  Challenge difficulty: 15 to 50

  Allowed qualities: reputation, wit, sensibility, prudence, fortune, scandal, influence, accomplishment, mystery
  Allowed relationship dimensions: regard, intimacy, obligation, romanticInterest

REQUIREMENTS FORMAT:
  Quality gate: { "reputation": { "min": 10 } }
  Story flag gate: { "awkward_introduction": true }
  Combine as needed. Only reference qualities that exist and story flags the player has.

REPEATABILITY:
- Set isRepeatable to true for storylets that represent recurring social situations — ambient encounters, ongoing rivalries, standing invitations, daily routines, or events that could plausibly happen more than once.
- Set isRepeatable to false for storylets that represent singular dramatic moments — a secret revealed, a first meeting, a decisive confrontation, a one-off event, or anything whose narrative impact would be cheapened by repetition.
- When in doubt, consider: would a reader find it strange to encounter this scene twice? If so, make it non-repeatable.

RULES:
- Generate exactly 2 or 3 branches
- Each branch must have distinct flavour and test different qualities where possible
- Branch costs should usually be 1 call; use 2 only for ambitious/risky options
- Set challenge to null for automatic-success branches (safe but lower reward)
- Failure outcomes should still advance the story — never a dead end
- Do NOT reference NPCs not listed in NPCS_HERE
- Do NOT reuse storylet titles from EXISTING_TITLES
- Do NOT use modern language or break period voice
- Do NOT include any text outside the JSON object

EXAMPLE STORYLET (for tone and structure reference):
{
  "title": "Mrs Norris Approaches",
  "description": "A purposeful rustling of skirts heralds the approach of Hartfield's most formidable gossip. She has that look in her eye.",
  "requirements": { "awkward_introduction": true },
  "isRepeatable": true,
  "branches": [
    {
      "title": "Engage her in gossip",
      "cost": { "calls": 1 },
      "challenge": { "quality": "sensibility", "difficulty": 25, "type": "broad" },
      "successText": "Mrs Norris settles beside you like a siege engine achieving its optimal range. Within ten minutes you know the contents of every noteworthy reticule in the room, the state of three engagements, and a scandal involving a bishop. Information is power.",
      "successEffects": { "influence": 3, "relationships": { "Mrs Norris": { "regard": 5, "intimacy": 8 } } },
      "failureText": "You attempt to draw Mrs Norris out, but instead she draws you out. By the time she departs, she knows your mother's maiden name, your opinion of the Prince Regent, and the precise state of your fortune. You have gained nothing. She has gained everything.",
      "failureEffects": { "mystery": -3, "relationships": { "Mrs Norris": { "regard": 2, "intimacy": 5 } } }
    },
    {
      "title": "Deflect with extreme politeness",
      "cost": { "calls": 1 },
      "challenge": { "quality": "prudence", "difficulty": 35, "type": "broad" },
      "successText": "You navigate Mrs Norris's interrogation with the skill of a diplomat at a hostile court. She departs knowing nothing more than she arrived with, which is itself an achievement worthy of song.",
      "successEffects": { "mystery": 2, "prudence": 1 },
      "failureText": "Despite your best efforts, Mrs Norris extracts a confidence you did not intend to share. It will be all over the Pump Room by morning.",
      "failureEffects": { "scandal": 2, "mystery": -2, "relationships": { "Mrs Norris": { "intimacy": 3 } } }
    }
  ]
}`;

// ── Context assembly ─────────────────────────────────────────────────────────

async function buildGenerationContext(player) {
  const location = LOCATIONS[player.currentLocation];
  if (!location) return null;

  // NPCs at this location
  const npcs = await NPC.findAll({ where: { defaultLocation: player.currentLocation } });

  // Player's relationships with those NPCs
  const relationships = await Relationship.findAll({
    where: { playerId: player.id },
    include: [{ model: NPC }],
  });
  const relMap = {};
  for (const rel of relationships) {
    if (rel.NPC) relMap[rel.NPC.name] = rel;
  }

  // Recent game log for narrative continuity
  const recentLogs = await GameLog.findAll({
    where: { playerId: player.id },
    include: [
      { model: Storylet, attributes: ['title'] },
      { model: Branch, attributes: ['title'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 5,
  });

  // Existing storylet titles at this location (to avoid duplicates)
  const existingStorylets = await Storylet.findAll({
    where: { location: player.currentLocation },
    attributes: ['title'],
  });

  return {
    player: {
      origin: player.origin,
      reputation: player.reputation,
      wit: player.wit,
      sensibility: player.sensibility,
      prudence: player.prudence,
      fortune: player.fortune,
      scandal: player.scandal,
      influence: player.influence,
      accomplishment: player.accomplishment,
      mystery: player.mystery,
      storyQualities: player.storyQualities || {},
    },
    location,
    npcsHere: npcs.map(n => ({
      name: n.name,
      description: n.description,
      personalityTraits: n.personalityTraits,
    })),
    relationships: npcs.map(n => {
      const rel = relMap[n.name];
      return {
        npc: n.name,
        regard: rel?.regard || 0,
        intimacy: rel?.intimacy || 0,
        obligation: rel?.obligation || 0,
        romanticInterest: rel?.romanticInterest || 0,
      };
    }),
    recentHistory: recentLogs.map(log => ({
      storylet: log.Storylet?.title || 'Unknown',
      branch: log.Branch?.title || 'Unknown',
      outcome: log.outcome,
      text: (log.narrativeText || '').slice(0, 150),
    })),
    existingStoryletTitles: existingStorylets.map(s => s.title),
  };
}

function buildUserPrompt(ctx) {
  const sq = Object.entries(ctx.player.storyQualities);
  const storyFlags = sq.length > 0
    ? sq.map(([k, v]) => `${k}: ${v}`).join(', ')
    : '(none yet)';

  const npcsSection = ctx.npcsHere.length > 0
    ? ctx.npcsHere.map(n => {
        const rel = ctx.relationships.find(r => r.npc === n.name);
        const relStr = rel
          ? `regard ${rel.regard}, intimacy ${rel.intimacy}, obligation ${rel.obligation}, romantic ${rel.romanticInterest}`
          : 'not yet met';
        return `- ${n.name}: ${n.description}\n  Traits: ${(n.personalityTraits || []).join(', ')}\n  Your relationship: ${relStr}`;
      }).join('\n')
    : '(No notable characters present)';

  const historySection = ctx.recentHistory.length > 0
    ? ctx.recentHistory.map(h => `- ${h.storylet} → ${h.branch}: ${h.outcome}. "${h.text}"`).join('\n')
    : '(No recent actions)';

  return `PLAYER STATE:
Origin: ${ctx.player.origin} | Reputation: ${ctx.player.reputation} | Wit: ${ctx.player.wit} | Sensibility: ${ctx.player.sensibility} | Prudence: ${ctx.player.prudence} | Fortune: ${ctx.player.fortune}
Scandal: ${ctx.player.scandal} | Influence: ${ctx.player.influence} | Accomplishment: ${ctx.player.accomplishment} | Mystery: ${ctx.player.mystery}
Story flags: ${storyFlags}

LOCATION: ${ctx.location.name} — ${ctx.location.description}

NPCS_HERE:
${npcsSection}

RECENT HISTORY (newest first):
${historySection}

EXISTING_TITLES at this location (do not reuse): ${ctx.existingStoryletTitles.join(', ') || '(none)'}

Generate one storylet.`;
}

// ── State fingerprint (for cache invalidation) ──────────────────────────────

function stateFingerprint(player) {
  const data = {
    location: player.currentLocation,
    reputationBand: Math.floor((player.reputation || 0) / 10),
    storyQualities: player.storyQualities || {},
  };
  return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
}

// ── Concurrency lock ─────────────────────────────────────────────────────────

// Promise-based lock: if generation is already in progress for a player+location,
// subsequent callers await the same promise instead of skipping or duplicating.
const generationInProgress = new Map();

// ── Main generation function ─────────────────────────────────────────────────

/**
 * Generate ambient storylets for a player at their current location.
 * Returns the number of storylets generated.
 */
async function generateStoryletsForPlayer(player) {
  if (!llmClient.isAvailable()) return 0;

  const lockKey = `${player.id}:${player.currentLocation}`;

  // If generation is already in progress, wait for it
  if (generationInProgress.has(lockKey)) {
    return generationInProgress.get(lockKey);
  }

  const promise = _doGenerate(player).finally(() => {
    generationInProgress.delete(lockKey);
  });
  generationInProgress.set(lockKey, promise);

  return promise;
}

async function _doGenerate(player) {
  if (!llmClient.isAvailable()) return 0;

  const fingerprint = stateFingerprint(player);

  // Count existing valid generated storylets for this player+location+state
  // Use JSON field extraction compatible with SQLite
  const allGenerated = await Storylet.findAll({
    where: {
      location: player.currentLocation,
      generated: true,
    },
    attributes: ['id', 'generationContext'],
  });

  const existingCount = allGenerated.filter(s => {
    const ctx = s.generationContext;
    return ctx && ctx.playerId === player.id && ctx.stateHash === fingerprint;
  }).length;

  const needed = MAX_GENERATED - existingCount;
  if (needed <= 0) return 0;

  const context = await buildGenerationContext(player);
  if (!context) return 0;

  let generated = 0;
  for (let i = 0; i < needed; i++) {
    try {
      const userPrompt = buildUserPrompt(context);
      console.log(`🎭 Generating storylet for player ${player.id} at ${context.location.name} (${context.location.id})`);
      console.log(`📝 User prompt:\n${userPrompt}\n`);
      const raw = await llmClient.complete(SYSTEM_PROMPT, userPrompt);
      const { valid, storylet, errors } = validateGenerated(raw, context);

      if (!valid) {
        console.warn('Generated storylet failed validation:', errors);
        continue;
      }

      if (errors.length > 0) {
        console.warn('Generated storylet had warnings (clamped):', errors);
      }

      console.log(`✅ Generated: "${storylet.title}" (repeatable: ${storylet.isRepeatable})`);
      console.log(`   Branches: ${storylet.branches.map(b => b.title).join(' | ')}`);
      console.log(`   ${JSON.stringify(storylet, null, 2)}\n`);

      // Persist to DB
      const { branches, ...storyletData } = storylet;
      const created = await Storylet.create({
        ...storyletData,
        generationContext: {
          playerId: player.id,
          stateHash: fingerprint,
          generatedAt: new Date().toISOString(),
        },
      });

      for (const branchData of branches) {
        await Branch.create({
          ...branchData,
          storyletId: created.id,
        });
      }

      // Add the new title to context so the next iteration doesn't duplicate it
      context.existingStoryletTitles.push(storylet.title);
      generated++;
    } catch (err) {
      console.error('Storylet generation error:', err.message);
    }
  }

  return generated;
}

/**
 * Clean up expired generated storylets (state hash no longer matches).
 */
async function cleanupExpiredStorylets(player) {
  const fingerprint = stateFingerprint(player);

  const expired = await Storylet.findAll({
    where: {
      generated: true,
    },
  });

  for (const storylet of expired) {
    const ctx = storylet.generationContext;
    if (ctx?.playerId === player.id && ctx?.stateHash !== fingerprint) {
      await Branch.destroy({ where: { storyletId: storylet.id } });
      await storylet.destroy();
    }
  }
}

/**
 * Fire-and-forget: generate storylets in the background after a player action.
 * Cleans up stale generated content, then generates fresh content.
 */
function triggerEagerGeneration(player) {
  if (!llmClient.isAvailable()) return;

  // Run async — don't await, don't block the response
  (async () => {
    try {
      await cleanupExpiredStorylets(player);
      const count = await generateStoryletsForPlayer(player);
      if (count > 0) {
        console.log(`🎲 Generated ${count} ambient storylet(s) for player ${player.id} at ${player.currentLocation}`);
      }
    } catch (err) {
      console.error('Eager generation failed:', err.message);
    }
  })();
}

module.exports = {
  generateStoryletsForPlayer,
  cleanupExpiredStorylets,
  triggerEagerGeneration,
  stateFingerprint,
  buildGenerationContext,
  buildUserPrompt,
  SYSTEM_PROMPT,
};
