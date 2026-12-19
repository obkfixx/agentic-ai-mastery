import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {
  GeminiRequestError,
  callGeminiJson,
  extractGeminiResponseText,
  formatProviderFailureHint,
} from '../server/gemini.js';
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
    assert.equal(health.googleSsoEnabled, false);

    // 1b. Google SSO start redirects to not configured when unset
    const ssoUnsetRes = await fetch(`${BASE_URL}/api/auth/google/start`, {
      redirect: 'manual',
    });
    assert.equal(ssoUnsetRes.status, 302);
    assert.equal(
      ssoUnsetRes.headers.get('location'),
      '/?auth_error=google_not_configured'
    );

    // 2. Built frontend HTML + SPA fallback + robots.txt
    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    assert.ok(
      (robotsRes.headers.get('x-robots-tag') || '').includes('noindex'),
      'X-Robots-Tag Header fehlt'
    );
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes('Disallow: /'), 'robots.txt muss Disallow: / enthalten');

    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200);
    const html = await rootRes.text();
    assert.ok(html.includes('<meta name="color-scheme" content="light dark"'), 'index.html muss color-scheme Meta enthalten');
    assert.ok(html.includes('<meta name="robots" content="noindex, nofollow, noarchive, nosnippet"'), 'index.html muss noindex Meta enthalten');
    assert.ok(!html.includes('fonts.googleapis.com') && !html.includes('fonts.gstatic.com'), 'Keine externen Google-Fonts-Links erlaubt');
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
    const meJson = (await meRes.json()) as {
      user: { displayName: string } | null;
      googleSsoEnabled: boolean;
    };
    assert.equal(meJson.user?.displayName, 'Lena PM');
    assert.equal(meJson.googleSsoEnabled, false);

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

    // 6b. Socratic Mastery Check endpoint (initial question, follow-up, and 8-round stop rule)
    const socInitRes = await fetch(`${BASE_URL}/api/tutor/socratic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId: 'B1', messages: [] }),
    });
    assert.equal(socInitRes.status, 200);
    const socInit = (await socInitRes.json()) as {
      turn: { round: number; maxRounds: number; status: string; reply: string };
    };
    assert.equal(socInit.turn.round, 1);
    assert.equal(socInit.turn.maxRounds, 8);
    assert.equal(socInit.turn.status, 'in_progress');
    assert.ok(socInit.turn.reply.includes('?'), 'Socratic Einstieg muss eine Frage enthalten');

    const socFollowRes = await fetch(`${BASE_URL}/api/tutor/socratic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        moduleId: 'B1',
        messages: [
          { role: 'tutor', content: socInit.turn.reply },
          {
            role: 'user',
            content:
              'Ein LLM arbeitet probabilistisch und eignet sich für unstrukturierte E-Mails, während feste Rabattregeln deterministisch im Code laufen.',
          },
        ],
      }),
    });
    assert.equal(socFollowRes.status, 200);
    const socFollow = (await socFollowRes.json()) as {
      turn: { round: number; status: string; reply: string };
    };
    assert.equal(socFollow.turn.round, 2);
    assert.equal(socFollow.turn.status, 'in_progress');

    const eightUserTurns = Array.from({ length: 8 }, (_, idx) => ({
      role: 'user' as const,
      content: `Antwort ${idx + 1}: Deterministisch bedeutet feste Regeln im Code, probabilistisch ist Sprachschätzung mit Risiko und Prüfung.`,
    }));
    const socStopRes = await fetch(`${BASE_URL}/api/tutor/socratic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId: 'B1', messages: eightUserTurns }),
    });
    assert.equal(socStopRes.status, 200);
    const socStop = (await socStopRes.json()) as {
      turn: { status: string; masterySummary?: string };
    };
    assert.ok(
      socStop.turn.status === 'passed' || socStop.turn.status === 'needs_review',
      'Nach 8 Runden muss die Stop-Rule das Sokratik-Gespräch beenden'
    );
    assert.ok(
      typeof socStop.turn.masterySummary === 'string' && socStop.turn.masterySummary.length > 10,
      'Abschluss-Summary fehlt'
    );

    // 7. Bot & Scanner Blocker checks
    const botRootRes = await fetch(`${BASE_URL}/`, {
      headers: { 'User-Agent': 'GPTBot/1.0' },
    });
    assert.equal(botRootRes.status, 403, 'GPTBot muss auf / mit 403 geblockt werden');

    const botHealthRes = await fetch(`${BASE_URL}/api/health`, {
      headers: { 'User-Agent': 'GPTBot/1.0' },
    });
    assert.equal(botHealthRes.status, 200, '/api/health muss auch für Healthchecks offen bleiben');

    const botRobotsRes = await fetch(`${BASE_URL}/robots.txt`, {
      headers: { 'User-Agent': 'GPTBot/1.0' },
    });
    assert.equal(botRobotsRes.status, 200, '/robots.txt muss lesbar bleiben');

    const scannerEnvRes = await fetch(`${BASE_URL}/.env`);
    assert.equal(scannerEnvRes.status, 403, '/.env Scanner-Pfad muss 403 liefern');

    const scannerWpRes = await fetch(`${BASE_URL}/wp-login.php`);
    assert.equal(scannerWpRes.status, 403, '/wp-login.php Scanner-Pfad muss 403 liefern');

    // 8. Geo-IP filter checks (X-Forwarded-For with trust proxy = 1)
    const cnBlockedRes = await fetch(`${BASE_URL}/`, {
      headers: { 'X-Forwarded-For': '1.2.4.8' },
    });
    assert.equal(cnBlockedRes.status, 403, 'CN IP 1.2.4.8 muss auf / mit 403 geblockt werden');

    const cnHealthRes = await fetch(`${BASE_URL}/api/health`, {
      headers: { 'X-Forwarded-For': '1.2.4.8' },
    });
    assert.equal(cnHealthRes.status, 200, '/api/health muss trotz Geo-IP erreichbar bleiben');

    const deAllowedRes = await fetch(`${BASE_URL}/`, {
      headers: { 'X-Forwarded-For': '46.114.0.1' },
    });
    assert.equal(deAllowedRes.status, 200, 'DE IP 46.114.0.1 muss auf / durchgelassen werden');

    assert.ok(
      !stderr.includes('WRN_ERL_DEPRECATED_DEFAULT_EXPORT'),
      `Unerwartete DeprecationWarning im Server-Log: ${stderr}`
    );

    await runGoogleSsoRedirectCheck();
    await runHardAccessGateCheck();
    await runGeminiClientResilienceCheck();

    console.log(
      '[smoke-test] OK: /api/health, /, Register + Gast-Migration, /api/auth/me, Progress-Sync, /api/coach/evaluate, /api/tutor/socratic, Gemini-Client (Thinking-Parts/Retry/Header), Google SSO PKCE, Bot-Blocker, Geo-IP & Hard-Access-Gate erfolgreich verifiziert.'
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

async function runGoogleSsoRedirectCheck() {
  const ssoPort = 4320;
  const ssoUrl = `http://127.0.0.1:${ssoPort}`;
  const tmpSsoDb = `/tmp/agentic-ai-smoke-sso-${process.pid}.json`;
  await fs.rm(tmpSsoDb, { force: true });

  const serverEntry = path.resolve(process.cwd(), 'dist/server/server/index.js');
  const child = spawn(process.execPath, [serverEntry], {
    env: {
      ...process.env,
      PORT: String(ssoPort),
      NODE_ENV: 'test',
      DATABASE_URL: '',
      LOCAL_DB_PATH: tmpSsoDb,
      APP_ACCESS_CODE: '',
      GOOGLE_CLIENT_ID: 'test-cid',
      GOOGLE_CLIENT_SECRET: 'test-secret',
      SESSION_SECRET: 'smoke-test-session-secret-12345',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    const start = Date.now();
    while (Date.now() - start < 10_000) {
      try {
        const res = await fetch(`${ssoUrl}/api/health`);
        if (res.ok) break;
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    const hRes = await fetch(`${ssoUrl}/api/health`);
    const hJson = (await hRes.json()) as { googleSsoEnabled?: boolean };
    assert.equal(hJson.googleSsoEnabled, true, 'googleSsoEnabled muss bei gesetzten Credentials true sein');

    const startRes = await fetch(`${ssoUrl}/api/auth/google/start`, {
      redirect: 'manual',
    });
    assert.equal(startRes.status, 302);
    const loc = startRes.headers.get('location') || '';
    assert.ok(
      loc.startsWith('https://accounts.google.com/o/oauth2/v2/auth?'),
      `Unerwartete Redirect-URL: ${loc}`
    );
    assert.ok(loc.includes('code_challenge_method=S256'), 'PKCE S256 fehlt');
    assert.ok(loc.includes('client_id=test-cid'), 'client_id fehlt in Authorize URL');

    const setCookie = startRes.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes('aai_oauth_state='), 'aai_oauth_state Cookie fehlt');
    assert.ok(setCookie.toLowerCase().includes('httponly'), 'aai_oauth_state muss HttpOnly sein');
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 250));
    await fs.rm(tmpSsoDb, { force: true });
  }
}

async function runHardAccessGateCheck() {
  const gatePort = 4321;
  const gateUrl = `http://127.0.0.1:${gatePort}`;
  const tmpGateDb = `/tmp/agentic-ai-smoke-gate-${process.pid}.json`;
  await fs.rm(tmpGateDb, { force: true });

  const serverEntry = path.resolve(process.cwd(), 'dist/server/server/index.js');
  const child = spawn(process.execPath, [serverEntry], {
    env: {
      ...process.env,
      PORT: String(gatePort),
      NODE_ENV: 'test',
      DATABASE_URL: '',
      LOCAL_DB_PATH: tmpGateDb,
      APP_ACCESS_CODE: 'geheim123',
      ALLOW_REGISTRATION: 'false',
      ALLOWED_EMAILS: 'erlaubt@example.com',
      SESSION_SECRET: 'smoke-test-session-secret-12345',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    const start = Date.now();
    while (Date.now() - start < 10_000) {
      try {
        const res = await fetch(`${gateUrl}/api/health`);
        if (res.ok) break;
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    // Before unlock: /api/health must return minimal 200 without leaking modules/security internals
    const hRes = await fetch(`${gateUrl}/api/health`);
    assert.equal(hRes.status, 200);
    const hJson = (await hRes.json()) as {
      status?: string;
      private?: boolean;
      accessGateRequired?: boolean;
      modulesCount?: number;
    };
    assert.equal(hJson.status, 'ok');
    assert.equal(hJson.private, true);
    assert.equal(hJson.accessGateRequired, true);
    assert.equal(hJson.modulesCount, undefined);

    // Before unlock: /api/auth/me must minimize metadata
    const lockedMeRes = await fetch(`${gateUrl}/api/auth/me`);
    assert.equal(lockedMeRes.status, 200);
    const lockedMeJson = (await lockedMeRes.json()) as {
      accessGateRequired?: boolean;
      accessUnlocked?: boolean;
      allowRegistration?: boolean;
      googleSsoEnabled?: boolean;
      coachModel?: string;
    };
    assert.equal(lockedMeJson.accessGateRequired, true);
    assert.equal(lockedMeJson.accessUnlocked, false);
    assert.equal(lockedMeJson.allowRegistration, false);
    assert.equal(lockedMeJson.googleSsoEnabled, false);
    assert.equal(lockedMeJson.coachModel, '');

    // Without access cookie, / must serve only the neutral private gate HTML (no branding, no assets, no Google Fonts)
    const lockedRootRes = await fetch(`${gateUrl}/`);
    assert.equal(lockedRootRes.status, 200);
    const gateHtml = await lockedRootRes.text();
    assert.ok(gateHtml.includes('Privater Bereich'), 'Neutrale Gate-Überschrift fehlt');
    assert.ok(
      gateHtml.includes('Kein öffentliches oder geschäftsmäßiges Angebot'),
      'Privater Nicht-Öffentlich-Hinweis fehlt'
    );
    assert.ok(!gateHtml.includes('Agentic AI Mastery'), 'Ungeschütztes Gate darf keinen Produktnamen verraten');
    assert.ok(!gateHtml.includes('/assets/'), 'Ohne Access-Cookie dürfen keine /assets/ Bundles verlinkt sein');
    assert.ok(!gateHtml.includes('fonts.googleapis.com'), 'Gate darf keine Google-Fonts-Links enthalten');

    // Static assets and Socratic tutor without cookie must return 403
    const assetRes = await fetch(`${gateUrl}/assets/test.js`);
    assert.equal(assetRes.status, 403, 'Ungeschützter Asset-Abruf muss 403 liefern');

    const lockedTutorRes = await fetch(`${gateUrl}/api/tutor/socratic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId: 'B1', messages: [] }),
    });
    assert.equal(lockedTutorRes.status, 403, 'Ungeschützter Socratic-Tutor-Aufruf muss 403 liefern');

    // Wrong code -> 401
    const badUnlockRes = await fetch(`${gateUrl}/api/auth/unlock-access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'falsch' }),
    });
    assert.equal(badUnlockRes.status, 401);

    // Correct code -> 200 + aai_access cookie -> full health, full SPA, registration blocked
    const unlockRes = await fetch(`${gateUrl}/api/auth/unlock-access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'geheim123' }),
    });
    assert.equal(unlockRes.status, 200);
    const accessCookie = (unlockRes.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(accessCookie.includes('aai_access='), 'aai_access Cookie fehlt nach Unlock');

    const unlockedHealthRes = await fetch(`${gateUrl}/api/health`, {
      headers: { Cookie: accessCookie },
    });
    assert.equal(unlockedHealthRes.status, 200);
    const unlockedHealth = (await unlockedHealthRes.json()) as {
      modulesCount?: number;
      security?: { hardAccessGate?: boolean; publicRegistration?: boolean };
    };
    assert.equal(unlockedHealth.modulesCount, 19);
    assert.equal(unlockedHealth.security?.hardAccessGate, true);
    assert.equal(unlockedHealth.security?.publicRegistration, false);

    const unlockedRootRes = await fetch(`${gateUrl}/`, {
      headers: { Cookie: accessCookie },
    });
    assert.equal(unlockedRootRes.status, 200);
    const unlockedHtml = await unlockedRootRes.text();
    assert.ok(
      unlockedHtml.includes('Agentic AI Mastery'),
      'Mit gültigem Access-Cookie muss die echte SPA geladen werden'
    );
    assert.ok(!unlockedHtml.includes('fonts.googleapis.com'), 'SPA HTML darf keine Google-Fonts-Links enthalten');

    // Registration must return 403 when ALLOW_REGISTRATION=false
    const blockedRegRes = await fetch(`${gateUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: accessCookie,
      },
      body: JSON.stringify({
        email: 'erlaubt@example.com',
        displayName: 'Test User',
        password: 'SicheresPasswort123!',
      }),
    });
    assert.equal(blockedRegRes.status, 403, 'Registrierung muss bei ALLOW_REGISTRATION=false mit 403 blockiert sein');
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 250));
    await fs.rm(tmpGateDb, { force: true });
  }
}

async function runGeminiClientResilienceCheck() {
  // 1. Thinking parts must be ignored in favor of the actual JSON output part
  const extracted = extractGeminiResponseText({
    candidates: [
      {
        content: {
          parts: [
            { thought: true, text: 'Ich prüfe zuerst die Kriterien…' },
            { text: '{"reply":"Gute Frage!","status":"in_progress","coveredConcepts":[],"openGaps":[]}' },
          ],
        },
      },
    ],
  });
  assert.equal(
    extracted,
    '{"reply":"Gute Frage!","status":"in_progress","coveredConcepts":[],"openGaps":[]}',
    'extractGeminiResponseText muss thought:true-Parts überspringen'
  );

  // 2. Mock Gemini server: first call 503 -> retry succeeds with thinking part + valid JSON
  const fakeKey = 'AQ.TestSecretKeyNeverLeak';
  let calls = 0;
  const seenUrls: string[] = [];
  const seenHeaders: Array<string | undefined> = [];
  const seenBodies: Array<Record<string, unknown>> = [];

  const mockServer = http.createServer(async (req, res) => {
    calls += 1;
    seenUrls.push(req.url ?? '');
    const keyHeader = req.headers['x-goog-api-key'];
    seenHeaders.push(typeof keyHeader === 'string' ? keyHeader : undefined);
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.from(chunk));
    }
    const rawBody = Buffer.concat(chunks).toString('utf8');
    if (rawBody) {
      seenBodies.push(JSON.parse(rawBody) as Record<string, unknown>);
    }

    if (calls === 1) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'Temporary overload' } }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                { thought: true, text: 'Überlegung vor der JSON-Ausgabe' },
                { text: '{"reply":"Welche harte Regel stoppt das?","status":"in_progress","coveredConcepts":["Risiko"],"openGaps":["Guardrail"]}' },
              ],
            },
          },
        ],
      })
    );
  });

  await new Promise<void>((resolve) => mockServer.listen(0, '127.0.0.1', () => resolve()));
  const address = mockServer.address();
  assert.ok(address && typeof address === 'object', 'Mock-Server-Port fehlt');
  const mockBaseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const result = await callGeminiJson<{ reply: string; status: string }>({
      modelName: 'gemini-3.5-flash-lite',
      system: 'Test',
      contents: [{ role: 'user', parts: [{ text: 'Hallo' }] }],
      responseSchema: { type: 'OBJECT', properties: { reply: { type: 'STRING' } } },
      legacyTemperature: 0.35,
      timeoutMs: 5_000,
      label: 'Mock-Socratic',
      apiBaseUrl: mockBaseUrl,
      apiKey: fakeKey,
    });

    assert.equal(calls, 2, 'Nach HTTP 503 muss callGeminiJson automatisch wiederholen');
    assert.equal(result.usedModel, 'gemini-3.5-flash-lite');
    assert.equal(result.parsed.reply, 'Welche harte Regel stoppt das?');
    assert.equal(result.parsed.status, 'in_progress');
    assert.ok(seenUrls.every((u) => !u.includes('key=')), 'API-Key darf nicht in URL-Query stehen');
    assert.ok(seenHeaders.every((h) => h === fakeKey), 'API-Key muss per x-goog-api-key gesendet werden');
    const genCfg = seenBodies[0]?.generationConfig as Record<string, unknown> | undefined;
    assert.ok(genCfg && !('temperature' in genCfg), 'temperature darf bei gemini-3.x nicht gesendet werden');
  } finally {
    await new Promise<void>((resolve) => mockServer.close(() => resolve()));
  }

  // 3. Failure hints classify status codes clearly without leaking secrets
  const h429 = formatProviderFailureHint(new GeminiRequestError('Gemini HTTP 429', { status: 429, retryable: true }));
  const h401 = formatProviderFailureHint(new GeminiRequestError(`Gemini HTTP 401 ${fakeKey}`, { status: 401, retryable: false }));
  const h404 = formatProviderFailureHint(new GeminiRequestError('Gemini HTTP 404', { status: 404, retryable: false }));
  const h503 = formatProviderFailureHint(new GeminiRequestError('Gemini HTTP 503', { status: 503, retryable: true }));
  assert.ok(h429.includes('429'));
  assert.ok(h401.includes('401/403') && !h401.includes(fakeKey));
  assert.ok(h404.includes('404'));
  assert.ok(h503.includes('5xx'));
}

run().catch((err) => {
  console.error('[smoke-test] FEHLER:', err);
  process.exit(1);
});
