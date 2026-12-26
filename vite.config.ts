import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fetchAllLivePortfolioData } from './scripts/live-fetcher.mjs';

const SNAPSHOT_FILE = path.resolve(__dirname, 'public/data/live-snapshot.json');
let inFlightSync: Promise<unknown> | null = null;

function livePortfolioApiPlugin() {
  return {
    name: 'live-portfolio-api',
    configureServer(server) {
      server.middlewares.use('/api/live-sync', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.setHeader('Allow', 'GET');
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }
        try {
          if (!inFlightSync) {
            inFlightSync = fetchAllLivePortfolioData()
              .then(async (data) => {
                // Persist latest live snapshot to disk so reloads never flash stale counts
                try {
                  await writeFile(SNAPSHOT_FILE, JSON.stringify(data, null, 2), 'utf-8');
                } catch {
                  // Non-fatal if filesystem write is unavailable
                }
                return data;
              })
              .finally(() => {
                inFlightSync = null;
              });
          }
          const data = await inFlightSync;
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(data));
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Failed to sync live platform data' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), livePortfolioApiPlugin()],
  server: {
    watch: {
      ignored: ['**/public/data/live-snapshot.json'],
    },
  },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
  },
});
