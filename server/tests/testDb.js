import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { connectDB, disconnectDB } from '../src/config/db.js';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function findLocalMongod() {
  const candidates = ['/opt/homebrew/bin/mongod', '/usr/local/bin/mongod'];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  const locator = process.platform === 'win32' ? 'where.exe' : 'which';
  const result = spawnSync(locator, ['mongod'], { encoding: 'utf8' });
  if (result.status !== 0 || !result.stdout) return null;
  return result.stdout.split(/\r?\n/)[0].trim() || null;
}

async function waitForPort(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const socket = net.createConnection({ host: '127.0.0.1', port }, () => {
          socket.end();
          resolve();
        });
        socket.on('error', reject);
      });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error(`Timed out waiting for mongod on port ${port}`);
}

export async function startTestDb() {
  if (process.env.TEST_MONGODB_URI) {
    await connectDB(process.env.TEST_MONGODB_URI);
    return {
      stop: async () => {
        await disconnectDB();
      }
    };
  }

  const mongodBin = findLocalMongod();
  if (mongodBin) {
    const port = await getFreePort();
    const dbDir = await fs.mkdtemp(path.join(os.tmpdir(), 'krishimitra-test-db-'));
    const child = spawn(
      mongodBin,
      ['--dbpath', dbDir, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet'],
      { stdio: 'ignore' }
    );

    try {
      await waitForPort(port);
      await connectDB(`mongodb://127.0.0.1:${port}/krishimitra_test`);
      return {
        stop: async () => {
          await disconnectDB();
          child.kill('SIGTERM');
          await new Promise((resolve) => {
            child.once('exit', resolve);
            setTimeout(resolve, 2000);
          });
          await fs.rm(dbDir, { recursive: true, force: true });
        }
      };
    } catch (err) {
      child.kill('SIGKILL');
      await fs.rm(dbDir, { recursive: true, force: true });
      throw err;
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
  return {
    stop: async () => {
      await disconnectDB();
      await mongoServer.stop();
    }
  };
}
