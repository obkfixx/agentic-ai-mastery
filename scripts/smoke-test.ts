import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createInitialProgress } from '../shared/mastery.js';

const PORT = 4319;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TMP_DB_PATH = `/tmp/agentic-ai-smoke-db-${process.pid}.json`;

async function waitForHealth(timeoutMs = 10_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {
      // Retry until ready
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server did not become healthy in time.');
}

async function run() {
  await fs.rm(TMP_DB_PATH, { force: true });

  const serverEntry = path.resolve(process.cwd(), 'dist/server/server/index.js');
  const child = spawn(process.execPath, [serverEntry], {
    env: {
      ...process.env,
      PORT: String(PORT),
      NODE_ENV: 'test',
      DATABASE_URL: '',
      LOCAL_DB_PATH: TMP_DB_PATH,
      APP_ACCESS_CODE: '',
      GEMINI_API_KEY: '',
      OPENAI_API_KEY: '',
      ANTHROPIC_API_KEY: '',
      SESSION_SECRET: 'smoke-test-session-secret-12345',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.on('data', (d) => {
    stderr += d.toString();
  });

  try {
    await waitForHealth();

    // 1. Healthcheck
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(health.status, 'ok');
    assert.equal(health.modulesCount, 19);
    assert.ok(Number(health.glossaryCount) >= 28);
    assert.equal(health.storage, 'local-json');
    assert.equal(health.coachProvider, 'local-rubric');

    // 2. Built frontend HTML + SPA fallback
    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200);
    const html = await rootRes.text();
    assert.ok(html.includes('<meta name="color-scheme" content="light dark"'), 'index.html muss color-scheme Meta enthalten');
    assert.ok(html.includes('Agentic AI Mastery'), 'index.html Titel fehlt');

    // 3. Register with guestProgress migration
    const guestProgress = createInitialProgress();
    guestProgress.modules.B1 = {
      moduleId: 'B1',
      manualStatus: 'mastered',
      masteredAt: new Date().toISOString(),
      lastReviewedAt: new Date().toISOString(),
      memoryStrength: 100,
      reviewCount: 1,
      drillAnswers: { 'B1-D1': 'a' },
      practiceDraft: 'Erster Entwurf aus dem Gastmodus.',
      checkedCriteria: { 0: true },
      lastCoachFeedback: null,
    };

    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'lena.pm@example.de',
        displayName: 'Lena PM',
        password: 'SicheresPasswort123!',
        guestProgress,
      }),
    });
    assert.equal(regRes.status, 201, `Registrierung Status ${regRes.status}`);
    const setCookie = regRes.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('aai_session='), 'Session-Cookie fehlt');
    const cookieHeader = setCookie.split(';')[0];
    const regJson = (await regRes.json()) as {
      user: { email: string; displayName: string };
      progress: { modules: Record<string, { memoryStrength: number }> };
    };
    assert.equal(regJson.user.email, 'lena.pm@example.de');
    assert.equal(regJson.progress.modules.B1?.memoryStrength, 100);

    // 4. Auth Me check
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(meRes.status, 200);
    const meJson = (await meRes.json()) as { user: { displayName: string } | null };
    assert.equal(meJson.user?.displayName, 'Lena PM');

    // 5. PUT + GET progress sync
    const updatedProgress = {
      ...regJson.progress,
      lastVisitedModuleId: 'B2',
      modules: {
        ...regJson.progress.modules,
        B2: {
          moduleId: 'B2',
          manualStatus: 'mastered',
          masteredAt: new Date().toISOString(),
          lastReviewedAt: new Date().toISOString(),
          memoryStrength: 100,
          reviewCount: 1,
          drillAnswers: {},
          practiceDraft: 'B2 Notiz',
          checkedCriteria: {},
          lastCoachFeedback: null,
        },
      },
    };
    const putRes = await fetch(`${BASE_URL}/api/progress`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ progress: updatedProgress }),
    });
    assert.equal(putRes.status, 200);

    const getRes = await fetch(`${BASE_URL}/api/progress`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(getRes.status, 200);
    const getJson = (await getRes.json()) as {
      progress: { lastVisitedModuleId: string; modules: Record<string, unknown> };
    };
    assert.equal(getJson.progress.lastVisitedModuleId, 'B2');
    assert.ok(getJson.progress.modules.B2, 'B2 wurde nicht im Sync gespeichert');

    // 6. Coach evaluate endpoint (local rubric fallback)
    const coachRes = await fetch(`${BASE_URL}/api/coach/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({
        moduleId: 'B1',
        submission:
          '1. KI-Schritte (probabilistisch): Unstrukturierte E-Mails und PDFs lesen.\n2. Code-Schritte (deterministisch): Pflichtfelder, USt-IdNr und Bonitätsgrenze von 25.000 € prüfen.\n3. Risiko-Senkung: Keine Rechenfehler und klare menschliche Kontrolle.',
      }),
    });
    assert.equal(coachRes.status, 200);
    const coachJson = (await coachRes.json()) as {
      evaluation: {
        score: number;
        provider: string;
        metCriteria: string[];
        openCriteria: string[];
        nextTip: string;
      };
    };
    assert.equal(coachJson.evaluation.provider, 'local-rubric');
    assert.ok(coachJson.evaluation.score >= 40 && coachJson.evaluation.score <= 100);
    assert.ok(coachJson.evaluation.metCriteria.length >= 1);
    assert.ok(coachJson.evaluation.nextTip.length > 10);

    console.log(
      '[smoke-test] OK: /api/health, /, Register + Gast-Migration, /api/auth/me, Progress-Sync und /api/coach/evaluate erfolgreich verifiziert.'
    );
  } catch (err) {
    console.error('[smoke-test] Server stderr:', stderr);
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
    await fs.rm(TMP_DB_PATH, { force: true });
  }
}

run().catch((err) => {
  console.error('[smoke-test] FEHLER:', err);
  process.exit(1);
});
