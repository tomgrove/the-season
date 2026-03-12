const { Storylet, Branch } = require('../models');

async function seedStorylets() {
  const storylets = [
    {
      title: 'An Awkward Introduction',
      description: 'Lady Ashworth holds court at the centre of the Assembly Rooms. An introduction is essential — but how to secure one?',
      location: 'assembly_rooms',
      requirements: { reputation: { min: 5 }, awkward_introduction: false },
      isRepeatable: false,
      sortOrder: 1,
      branches: [
        {
          title: 'Curtsy and wait to be noticed',
          sortOrder: 1,
          cost: { calls: 1 },
          challenge: { quality: 'prudence', difficulty: 30, type: 'broad' },
          successText: "Lady Ashworth inclines her head with the faintest suggestion of approval. 'You are newly arrived, I think? You may sit beside me.' In Hartfield, this is tantamount to a royal decree.",
          successEffects: { reputation: 5, storyQualities: { awkward_introduction: 1 }, relationships: { 'Lady Ashworth': { regard: 10, intimacy: 5 } } },
          failureText: 'You curtsy deeply — to the empty space where Lady Ashworth stood a moment ago. She has moved on to greet someone of consequence. The room notices.',
          failureEffects: { reputation: -2, scandal: 1, storyQualities: { awkward_introduction: 1 } },
        },
        {
          title: 'Make a witty observation about the music',
          sortOrder: 2,
          cost: { calls: 1 },
          challenge: { quality: 'wit', difficulty: 40, type: 'broad' },
          successText: "'I do believe,' you remark, 'that the violinist is either very drunk or very modern.' Lady Ashworth's fan pauses mid-flutter. A smile — genuine, dangerous — crosses her face. 'How refreshing. Come, sit with me.'",
          successEffects: { reputation: 8, mystery: 3, storyQualities: { awkward_introduction: 1 }, relationships: { 'Lady Ashworth': { regard: 12, intimacy: 3 } } },
          failureText: "Your observation about the music lands with the elegance of a horse in a drawing room. Lady Ashworth's eyebrow achieves a height you did not think anatomically possible.",
          failureEffects: { scandal: 3, reputation: -1, storyQualities: { awkward_introduction: 1 } },
        },
        {
          title: 'Feign a swoon near Lady Ashworth',
          sortOrder: 3,
          cost: { calls: 1 },
          challenge: { quality: 'sensibility', difficulty: 25, type: 'broad' },
          successText: "You sway artfully. 'My dear creature!' Lady Ashworth is all solicitude. Colonel Hartley appears with a glass of water and steady hands. In five minutes you have met two of the most important people in Hartfield.",
          successEffects: { reputation: 2, storyQualities: { awkward_introduction: 1 }, relationships: { 'Lady Ashworth': { regard: 5, intimacy: 8 }, 'Colonel Hartley': { regard: 8, intimacy: 5 } } },
          failureText: 'You swoon magnificently. Unfortunately, no one catches you. The floor is unforgiving. Mrs Norris will be dining on this story for weeks.',
          failureEffects: { scandal: 5, reputation: -3, storyQualities: { awkward_introduction: 1 }, relationships: { 'Mrs Norris': { regard: -5, intimacy: 3 } } },
        },
      ],
    },
    {
      title: 'The Dance Card',
      description: 'The musicians strike up. Partners are sought. Your dance card awaits its first inscription.',
      location: 'assembly_rooms',
      requirements: { reputation: { min: 10 }, awkward_introduction: true },
      isRepeatable: true,
      sortOrder: 2,
      branches: [
        {
          title: 'Accept the next gentleman who asks',
          sortOrder: 1,
          cost: { calls: 1 },
          challenge: { quality: 'prudence', difficulty: 20, type: 'broad' },
          successText: 'The dance is pleasant, your partner attentive if unremarkable. But the room sees you dancing, and that is what matters. You exist; you participate; you belong.',
          successEffects: { reputation: 3, accomplishment: 1 },
          failureText: 'Your partner treads on your foot twice and discusses turnip farming for the duration of two sets. Still — you were seen to dance.',
          failureEffects: { reputation: 1, accomplishment: 1 },
        },
        {
          title: 'Seek out Mr Fitzwilliam',
          sortOrder: 2,
          cost: { calls: 2 },
          challenge: { quality: 'wit', difficulty: 45, type: 'broad' },
          requirements: { reputation: { min: 20 }, danced_with_fitzwilliam: false },
          successText: "'I do not dance often,' he says, in a tone that suggests the sun does not often trouble itself to shine. Yet he extends his hand. The room holds its breath.",
          successEffects: { reputation: 10, mystery: 2, storyQualities: { danced_with_fitzwilliam: 1 }, relationships: { 'Mr Fitzwilliam': { regard: 8, romanticInterest: 5, intimacy: 5 } } },
          failureText: "'I thank you, but I am not inclined to dance this evening.' His refusal is perfectly polite and utterly devastating. Miss Lydia Marsh catches your eye and winces sympathetically.",
          failureEffects: { reputation: -2, storyQualities: { danced_with_fitzwilliam: 1 }, relationships: { 'Mr Fitzwilliam': { regard: -2 }, 'Miss Lydia Marsh': { regard: 3, intimacy: 2 } } },
        },
      ],
    },
    {
      title: 'Mrs Norris Approaches',
      description: 'A purposeful rustling of skirts heralds the approach of Hartfield\'s most formidable gossip. She has that look in her eye.',
      location: 'assembly_rooms',
      requirements: { awkward_introduction: true },
      isRepeatable: true,
      sortOrder: 3,
      branches: [
        {
          title: 'Engage her in gossip',
          sortOrder: 1,
          cost: { calls: 1 },
          challenge: { quality: 'sensibility', difficulty: 25, type: 'broad' },
          successText: 'Mrs Norris settles beside you like a siege engine achieving its optimal range. Within ten minutes you know the contents of every noteworthy reticule in the room, the state of three engagements, and a scandal involving a bishop. Information is power.',
          successEffects: { influence: 3, relationships: { 'Mrs Norris': { regard: 5, intimacy: 8 } } },
          failureText: "You attempt to draw Mrs Norris out, but instead she draws you out. By the time she departs, she knows your mother's maiden name, your opinion of the Prince Regent, and the precise state of your fortune. You have gained nothing. She has gained everything.",
          failureEffects: { mystery: -3, relationships: { 'Mrs Norris': { regard: 2, intimacy: 5 } } },
        },
        {
          title: 'Deflect with extreme politeness',
          sortOrder: 2,
          cost: { calls: 1 },
          challenge: { quality: 'prudence', difficulty: 35, type: 'broad' },
          successText: "You navigate Mrs Norris's interrogation with the skill of a diplomat at a hostile court. She departs knowing nothing more than she arrived with, which is itself an achievement worthy of song.",
          successEffects: { mystery: 2, prudence: 1 },
          failureText: 'Despite your best efforts, Mrs Norris extracts a confidence you did not intend to share. It will be all over the Pump Room by morning.',
          failureEffects: { scandal: 2, mystery: -2, relationships: { 'Mrs Norris': { intimacy: 3 } } },
        },
      ],
    },
    {
      title: 'A Question of Fortune',
      description: 'Opportunity presents itself in the card room and at the charity box. How shall you spend your resources?',
      location: 'assembly_rooms',
      requirements: { fortune: { min: 20 }, awkward_introduction: true },
      isRepeatable: true,
      sortOrder: 4,
      branches: [
        {
          title: 'Make a generous donation to the charity collection',
          sortOrder: 1,
          cost: { calls: 1, fortune: 15 },
          challenge: null,
          successText: 'You place your contribution in the box with studied casualness. Lady Ashworth nods approvingly. The Reverend Price beams. It is remarkable how quickly generosity becomes reputation.',
          successEffects: { reputation: 5, influence: 2, relationships: { 'Lady Ashworth': { regard: 3 }, 'Reverend Edmund Price': { regard: 8 } } },
          failureText: null,
          failureEffects: {},
        },
        {
          title: 'Wager on the card table',
          sortOrder: 2,
          cost: { calls: 1, fortune: 10 },
          challenge: { quality: 'wit', difficulty: 35, type: 'broad' },
          successText: 'The cards fall kindly. You gather your winnings with a modest smile that fools no one. Captain Blackwood raises his glass to you from across the room.',
          successEffects: { fortune: 25, mystery: 2, relationships: { 'Captain Blackwood': { regard: 5, intimacy: 3 } } },
          failureText: 'The cards are unkind. Your losses are modest but visible. Mrs Norris makes a note, mental or otherwise.',
          failureEffects: { fortune: -10, scandal: 1, relationships: { 'Mrs Norris': { intimacy: 2 } } },
        },
      ],
    },
    {
      title: 'Moonlight on the Terrace',
      description: 'The ballroom grows warm and the conversation wearying. The terrace doors stand open, offering cool air and possibility.',
      location: 'assembly_rooms',
      requirements: { reputation: { min: 15 }, awkward_introduction: true, moonlight_terrace: false },
      isRepeatable: false,
      sortOrder: 5,
      branches: [
        {
          title: 'Step outside for air, alone',
          sortOrder: 1,
          cost: { calls: 1 },
          challenge: null,
          successText: 'The night air is a relief after the press of bodies and ambitions. Stars glitter above the terrace. For a moment, you remember who you are beneath the courtesies and calculations.',
          successEffects: { sensibility: 2, mystery: 1, storyQualities: { moonlight_terrace: 1 } },
          failureText: null,
          failureEffects: {},
        },
        {
          title: 'Hope to encounter someone interesting',
          sortOrder: 2,
          cost: { calls: 2 },
          challenge: { quality: 'mystery', difficulty: 20, type: 'broad' },
          successText: "Captain Blackwood emerges from the shadows like a metaphor. 'I too find the company within somewhat... suffocating,' he says. His smile promises nothing good and everything exciting.",
          successEffects: { mystery: 3, scandal: 1, storyQualities: { moonlight_terrace: 1, met_blackwood_terrace: 1 }, relationships: { 'Captain Blackwood': { regard: 5, intimacy: 8, romanticInterest: 3 } } },
          failureText: 'You linger on the terrace with studied nonchalance, but the only person who joins you is a footman clearing glasses. The moon, at least, is beautiful.',
          failureEffects: { sensibility: 1, storyQualities: { moonlight_terrace: 1 } },
        },
      ],
    },
    {
      title: 'The Supper Interval',
      description: 'The dancing pauses for supper. Seating arrangements are a battlefield all their own.',
      location: 'assembly_rooms',
      requirements: { reputation: { min: 8 }, awkward_introduction: true, supper_interval: false },
      isRepeatable: false,
      sortOrder: 6,
      branches: [
        {
          title: 'Sit with Miss Lydia Marsh',
          sortOrder: 1,
          cost: { calls: 1 },
          challenge: { quality: 'wit', difficulty: 20, type: 'broad' },
          successText: "Lydia is delightful company — all laughter and dangerous observations. 'That dress,' she whispers, nodding toward Lady Ashworth, 'cost more than my annual allowance. I counted the buttons.' You like her immensely.",
          successEffects: { relationships: { 'Miss Lydia Marsh': { regard: 8, intimacy: 10 } }, wit: 1, storyQualities: { supper_interval: 1, met_lydia_supper: 1 } },
          failureText: 'Lydia chats amiably but you struggle to match her quicksilver pace. She is kind enough not to notice, or perhaps too absorbed in her own wit to care.',
          failureEffects: { relationships: { 'Miss Lydia Marsh': { regard: 3, intimacy: 5 } }, storyQualities: { supper_interval: 1, met_lydia_supper: 1 } },
        },
        {
          title: 'Arrange to sit near Colonel Hartley',
          sortOrder: 2,
          cost: { calls: 1 },
          challenge: { quality: 'sensibility', difficulty: 25, type: 'broad' },
          successText: 'Colonel Hartley discusses the war with neither bravado nor melancholy. He asks your opinion — and listens to the answer. It is, you realise, the first genuine conversation you have had all evening.',
          successEffects: { relationships: { 'Colonel Hartley': { regard: 10, intimacy: 8, romanticInterest: 2 } }, sensibility: 1, storyQualities: { supper_interval: 1, met_hartley_supper: 1 } },
          failureText: 'You manoeuvre toward Colonel Hartley but are intercepted by the Reverend Price, who wishes to discuss parish drainage. The Colonel smiles at you sympathetically from two seats away.',
          failureEffects: { relationships: { 'Reverend Edmund Price': { regard: 3, intimacy: 2 }, 'Colonel Hartley': { regard: 2 } }, storyQualities: { supper_interval: 1, met_price_supper: 1 } },
        },
      ],
    },
  ];

  for (const { branches, ...storyletData } of storylets) {
    const [storylet] = await Storylet.findOrCreate({
      where: { title: storyletData.title },
      defaults: storyletData,
    });

    for (const branchData of branches) {
      await Branch.findOrCreate({
        where: { storyletId: storylet.id, title: branchData.title },
        defaults: { ...branchData, storyletId: storylet.id },
      });
    }
  }

  console.log(`📖 Seeded ${storylets.length} storylets with branches`);
}

module.exports = { seedStorylets };
