import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import env from '../config/env.js';
import User from '../models/User.js';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'KrishiDemo@2026';

const DEMO_USERS = [
  {
    name: 'Ramesh Verma',
    identifier: '9876543210',
    identifierType: 'phone',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'hi'
  },
  {
    name: 'Dr. Ananya Deshmukh',
    identifier: 'mentor@krishimitra.demo',
    identifierType: 'email',
    role: 'mentor',
    accountStatus: 'active',
    preferredLanguage: 'en'
  },
  {
    name: 'Platform Admin',
    identifier: 'admin@krishimitra.demo',
    identifierType: 'email',
    role: 'admin',
    accountStatus: 'active',
    preferredLanguage: 'en'
  },
  {
    name: 'Mahesh Agro Traders',
    identifier: 'buyer@krishimitra.demo',
    identifierType: 'email',
    role: 'buyer',
    accountStatus: 'active',
    preferredLanguage: 'en'
  }
];

async function runSeed() {
  if (env.nodeEnv === 'production' && !env.enableDevSeed) {
    throw new Error('Refusing to run dev seed in production without ENABLE_DEV_SEED=true.');
  }

  await connectDB(env.mongodbUri);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const entry of DEMO_USERS) {
    await User.findOneAndUpdate(
      { identifier: entry.identifier },
      {
        $setOnInsert: {
          ...entry,
          passwordHash
        }
      },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded development accounts (farmer, mentor, admin) safely.');
  await disconnectDB();
}

runSeed().catch(async (err) => {
  console.error('Seed error:', err.message);
  await disconnectDB();
  process.exit(1);
});
