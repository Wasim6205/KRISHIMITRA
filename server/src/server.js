import { connectDB } from './config/db.js';
import env, { validateEnv } from './config/env.js';
import { createApp } from './app.js';

async function startServer() {
  validateEnv();
  await connectDB(env.mongodbUri);

  const app = createApp();
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`KrishiMitra API listening on port ${env.port} (/api/v1)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KrishiMitra server:', err);
  process.exit(1);
});
