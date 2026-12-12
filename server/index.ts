import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { attachAuth } from './auth.js';
import { db } from './db.js';
import { createApiRouter } from './routes.js';
import {
  botAndScannerBlocker,
  geoIpFilter,
  globalRateLimiter,
  hardAccessGateMiddleware,
} from './security.js';

function resolveClientDistDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), 'dist/client'),
    path.resolve(import.meta.dirname, '../../client'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) {
      return dir;
    }
  }
  return null;
}

async function startServer() {
  await db.init();

  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    next();
  });

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  });

  app.use(botAndScannerBlocker);
  app.use(geoIpFilter);
  app.use(globalRateLimiter);
  app.use(express.json({ limit: '1mb' }));
  app.use(attachAuth);
  app.use('/api', createApiRouter());
  app.use(hardAccessGateMiddleware);

  const clientDistDir = resolveClientDistDir();
  if (clientDistDir) {
    app.use(
      express.static(clientDistDir, {
        index: false,
        maxAge: '7d',
      })
    );

    // Express 5 safe SPA fallback (avoids app.get('*') path-to-regexp crash)
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  } else {
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      res
        .status(200)
        .type('text/plain')
        .send(
          'API-Server läuft. Im Entwicklungsmodus bitte Frontend via Vite (http://localhost:5173) öffnen oder `npm run build` ausführen.'
        );
    });
  }

  const port = Number(process.env.PORT) || 3001;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`[server] Bereit auf http://0.0.0.0:${port} (Storage: ${db.getStorageMode()})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[server] ${signal} empfangen — fahre geordnet herunter...`);
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('[server] Kritischer Startfehler:', err);
  process.exit(1);
});
