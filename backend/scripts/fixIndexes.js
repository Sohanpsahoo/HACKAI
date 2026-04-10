// Script to drop ALL custom indexes and rebuild clean
const mongoose = require('mongoose');
require('dotenv').config();

async function fixIndexes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // List existing indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:');
    indexes.forEach(i => console.log(`  - ${i.name}: ${JSON.stringify(i.key)} ${i.unique ? '(unique)' : ''} ${i.sparse ? '(sparse)' : ''}`));

    // Drop ALL custom indexes (keep only _id_)
    for (const idx of indexes) {
      if (idx.name !== '_id_') {
        try {
          await collection.dropIndex(idx.name);
          console.log(`✅ Dropped: ${idx.name}`);
        } catch (e) {
          console.log(`⚠ Could not drop ${idx.name}: ${e.message}`);
        }
      }
    }

    // Create ONLY the one index we need: tpcId unique sparse
    await collection.createIndex({ tpcId: 1 }, { unique: true, sparse: true });
    console.log('✅ Created: tpcId unique sparse index');

    // Final check
    const final = await collection.indexes();
    console.log('\nFinal indexes:');
    final.forEach(i => console.log(`  - ${i.name}: ${JSON.stringify(i.key)} ${i.unique ? '(unique)' : ''} ${i.sparse ? '(sparse)' : ''}`));

    console.log('\n✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixIndexes();
