const { NPC } = require('../models');

async function seedNPCs() {
  const npcs = [
    {
      name: 'Lady Ashworth',
      title: 'Lady',
      description: 'The undisputed queen of Hartfield society. Her approval is a currency more valuable than gold, and her displeasure has been known to end Seasons before they begin.',
      personalityTraits: ['imperious', 'sharp-tongued', 'secretly_kind', 'influential'],
      defaultLocation: 'assembly_rooms',
    },
    {
      name: 'Mr Fitzwilliam',
      title: 'Mr',
      description: 'Tall, handsome, and possessed of eight thousand a year. His reserve is often mistaken for pride, though those who penetrate his defences find unexpected depths.',
      personalityTraits: ['proud', 'reserved', 'honourable', 'wealthy', 'gradually_warm'],
      defaultLocation: 'assembly_rooms',
    },
    {
      name: 'Miss Lydia Marsh',
      title: 'Miss',
      description: 'A whirlwind of ribbons, laughter, and questionable judgement. She collects admirers the way others collect books, and is either your greatest ally or your most entertaining rival.',
      personalityTraits: ['vivacious', 'reckless', 'magnetic', 'gossip', 'loyal_underneath'],
      defaultLocation: 'pump_room',
    },
    {
      name: 'Colonel Hartley',
      title: 'Colonel',
      description: 'A military man of modest fortune but impeccable character. His quiet wit and steady warmth have a way of making one feel entirely at ease — and entirely seen.',
      personalityTraits: ['honourable', 'warm', 'witty', 'modest', 'perceptive'],
      defaultLocation: 'hartfield_park',
    },
    {
      name: 'Mrs Norris',
      title: 'Mrs',
      description: 'There is not a secret in Hartfield that Mrs Norris does not know, nor a reputation she has not catalogued. Her morning calls are legendary — and feared.',
      personalityTraits: ['nosy', 'petty', 'invaluable', 'tireless', 'surprisingly_shrewd'],
      defaultLocation: 'pump_room',
    },
    {
      name: 'Reverend Edmund Price',
      title: 'Rev',
      description: 'The new rector of Hartfield, earnest in his convictions and somewhat at sea in society. His sermons are improving; his dancing is not.',
      personalityTraits: ['earnest', 'principled', 'slightly_dull', 'kind', 'improving'],
      defaultLocation: 'church',
    },
    {
      name: 'Captain Blackwood',
      title: 'Captain',
      description: 'Recently arrived from parts unknown, Captain Blackwood has the sort of dark charm that makes mothers anxious and daughters foolish. His past is a locked room to which no one has the key.',
      personalityTraits: ['charismatic', 'dangerous', 'mysterious', 'charming', 'secretive'],
      defaultLocation: 'high_street',
    },
  ];

  for (const npc of npcs) {
    await NPC.findOrCreate({
      where: { name: npc.name },
      defaults: npc,
    });
  }

  console.log(`🎭 Seeded ${npcs.length} NPCs`);
}

module.exports = { seedNPCs };
