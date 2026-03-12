const { seedNPCs } = require('./npcs');
const { seedStorylets } = require('./storylets');

async function seedDatabase() {
  try {
    await seedNPCs();
    await seedStorylets();
    console.log('🌱 Database seeding complete');
  } catch (err) {
    console.error('❌ Seeding error:', err);
    throw err;
  }
}

module.exports = { seedDatabase };
