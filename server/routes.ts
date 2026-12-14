import crypto from 'node:crypto';
import { Router } from 'express';
import { MODULES, MODULE_MAP } from '../shared/curriculum/index.js';
import { GLOSSARY_TERMS } from '../shared/glossary.js';
import {
  createInitialProgress,
  mergeProgress,
  sanitizeProgressPayload,
} from '../shared/mastery.js';
import type { ModuleId } from '../shared/types.js';
import {
  type AuthenticatedRequest,
  clearSessionCookie,
  hashPassword,
  isAccessGateRequired,
  isAccessUnlocked,
  readAndClearOAuthStateCookie,
  requireAccessGate,
  requireAuth,
  setAccessCookie,
  setOAuthStateCookie,
  setSessionCookie,
  verifyAccessCodeInput,
  verifyPassword,
} from './auth.js';
import { evaluatePracticeSubmission, getConfiguredCoachProvider } from './coach.js';
import { db } from './db.js';
import {
  buildGoogleAuthorizeUrl,
  createPkcePair,
  exchangeGoogleCodeAndFetchProfile,
  getGoogleCallbackUrl,
  isEmailAllowed,
  isEmailAllowedForGoogleSso,
  isGoogleSsoConfigured,
} from './google-oauth.js';
import {
  authRateLimiter,
  coachRateLimiter,
  getSecuritySummary,
  isPublicRegistrationAllowed,
  tutorRateLimiter,
} from './security.js';
import { runSocraticTutorTurn } from './tutor.js';

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', async (req, res) => {
    try {
      await db.ping();
      if (isAccessGateRequired() && !isAccessUnlocked(req)) {
        res.json({
          status: 'ok',
          private: true,
          accessGateRequired: true,
          timestamp: new Date().toISOString(),
        });
        return;
      }
      const coach = getConfiguredCoachProvider();
      res.json({
        status: 'ok',
        storage: db.getStorageMode(),
        coachProvider: coach.provider,
        coachModel: coach.modelName,
        modulesCount: MODULES.length,
        glossaryCount: GLOSSARY_TERMS.length,
        accessGateRequired: isAccessGateRequired(),
        googleSsoEnabled: isGoogleSsoConfigured(),
        security: getSecuritySummary(),
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(500).json({
        status: 'error',
        error: err instanceof Error ? err.message : 'Healthcheck fehlgeschlagen',
      });
    }
  });

  router.get('/auth/me', (req: AuthenticatedRequest, res) => {
    if (isAccessGateRequired() && !isAccessUnlocked(req)) {
      res.json({
        user: null,
        accessGateRequired: true,
        accessUnlocked: false,
        allowRegistration: false,
        googleSsoEnabled: false,
        storageMode: 'local-json',
        coachProvider: 'local-rubric',
        coachModel: '',
      });
      return;
    }

    const coach = getConfiguredCoachProvider();
    res.json({
      user: req.authUser ?? null,
      accessGateRequired: isAccessGateRequired(),
      accessUnlocked: isAccessUnlocked(req),
      allowRegistration: isPublicRegistrationAllowed(),
      googleSsoEnabled: isGoogleSsoConfigured(),
      storageMode: db.getStorageMode(),
      coachProvider: coach.provider,
      coachModel: coach.modelName,
    });
  });

  router.post('/auth/unlock-access', authRateLimiter, (req, res) => {
    if (!isAccessGateRequired()) {
      res.json({ unlocked: true });
      return;
    }
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    if (!verifyAccessCodeInput(code)) {
      res.status(401).json({ error: 'Der Zugangscode stimmt leider nicht.' });
      return;
    }
    setAccessCookie(req, res, code.trim());
    res.json({ unlocked: true });
  });

  router.post('/auth/register', authRateLimiter, requireAccessGate, async (req, res) => {
    try {
      if (!isPublicRegistrationAllowed()) {
        res.status(403).json({
          error: 'Die Registrierung neuer Konten ist in diesem privaten Bereich deaktiviert.',
        });
        return;
      }

      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const displayName =
        typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const guestProgress = sanitizeProgressPayload(req.body?.guestProgress);

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Bitte gib eine gültige E-Mail-Adresse ein.' });
        return;
      }
      if (!isEmailAllowed(email)) {
        res.status(403).json({
          error: 'Diese E-Mail-Adresse ist für diesen privaten Bereich nicht freigeschaltet.',
        });
        return;
      }
      if (!displayName || displayName.length < 2) {
        res.status(400).json({ error: 'Bitte gib deinen Namen (mindestens 2 Zeichen) ein.' });
        return;
      }
      if (password.length < 8) {
        res
          .status(400)
          .json({ error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' });
        return;
      }

      const existing = await db.findUserByEmail(email);
      if (existing) {
        res
          .status(409)
          .json({ error: 'Diese E-Mail-Adresse ist bereits registriert. Bitte melde dich an.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await db.createUser({ email, displayName, passwordHash });
      const initialProgress = guestProgress
        ? mergeProgress(createInitialProgress(), guestProgress)
        : createInitialProgress();
      const savedProgress = await db.saveUserProgress(user.id, initialProgress);

      setSessionCookie(req, res, user.id);
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          authProvider: user.authProvider,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt,
        },
        progress: savedProgress,
      });
    } catch (err) {
      const pgCode = (err as { code?: string })?.code;
      if (pgCode === '23505') {
        res
          .status(409)
          .json({ error: 'Diese E-Mail-Adresse ist bereits registriert. Bitte melde dich an.' });
        return;
      }
      console.error('[auth/register]', err);
      res.status(500).json({ error: 'Registrierung fehlgeschlagen.' });
    }
  });

  router.post('/auth/login', authRateLimiter, requireAccessGate, async (req, res) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const guestProgress = sanitizeProgressPayload(req.body?.guestProgress);

      if (!email || !password) {
        res.status(400).json({ error: 'Bitte E-Mail-Adresse und Passwort eingeben.' });
        return;
      }

      const stored = await db.findUserByEmail(email);
      if (!stored) {
        res.status(401).json({ error: 'E-Mail-Adresse oder Passwort ist ungültig.' });
        return;
      }

      if (stored.passwordHash.startsWith('oauth:')) {
        res.status(400).json({
          error:
            'Dieses Konto nutzt Google-SSO. Bitte melde dich über „Mit Google / Gmail anmelden“ an.',
        });
        return;
      }

      const ok = await verifyPassword(password, stored.passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'E-Mail-Adresse oder Passwort ist ungültig.' });
        return;
      }

      const serverProgress = await db.getUserProgress(stored.id);
      const merged = guestProgress
        ? await db.saveUserProgress(stored.id, mergeProgress(serverProgress, guestProgress))
        : serverProgress;

      setSessionCookie(req, res, stored.id);
      res.json({
        user: {
          id: stored.id,
          email: stored.email,
          displayName: stored.displayName,
          authProvider: stored.authProvider,
          avatarUrl: stored.avatarUrl,
          createdAt: stored.createdAt,
        },
        progress: merged,
      });
    } catch (err) {
      console.error('[auth/login]', err);
      res.status(500).json({ error: 'Anmeldung fehlgeschlagen.' });
    }
  });

  router.get('/auth/google/start', authRateLimiter, requireAccessGate, (req, res) => {
    if (!isGoogleSsoConfigured()) {
      res.redirect(302, '/?auth_error=google_not_configured');
      return;
    }

    const { state, codeVerifier, codeChallenge } = createPkcePair();
    const redirectUri = getGoogleCallbackUrl(req);
    setOAuthStateCookie(req, res, { state, codeVerifier, redirectUri });

    const authorizeUrl = buildGoogleAuthorizeUrl({
      redirectUri,
      state,
      codeChallenge,
    });
    res.redirect(302, authorizeUrl);
  });

  router.get('/auth/google/callback', async (req, res) => {
    try {
      if (!isGoogleSsoConfigured()) {
        res.redirect(302, '/?auth_error=google_not_configured');
        return;
      }

      if (typeof req.query.error === 'string' && req.query.error) {
        res.redirect(302, '/?auth_error=google_cancelled');
        return;
      }

      const oauthCookie = readAndClearOAuthStateCookie(req, res);
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      const code = typeof req.query.code === 'string' ? req.query.code : '';

      if (!oauthCookie || !state || !code) {
        res.redirect(302, '/?auth_error=google_state_invalid');
        return;
      }

      const expectedBuf = Buffer.from(oauthCookie.state, 'utf8');
      const actualBuf = Buffer.from(state, 'utf8');
      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        res.redirect(302, '/?auth_error=google_state_invalid');
        return;
      }

      const profile = await exchangeGoogleCodeAndFetchProfile({
        code,
        codeVerifier: oauthCookie.codeVerifier,
        redirectUri: oauthCookie.redirectUri,
      });

      if (!isEmailAllowedForGoogleSso(profile.email)) {
        res.redirect(302, '/?auth_error=google_not_allowed');
        return;
      }

      const user = await db.findOrCreateGoogleUser({
        googleSub: profile.sub,
        email: profile.email,
        displayName: profile.name,
        avatarUrl: profile.picture,
      });

      // Ensure user_progress row exists in DB
      await db.getUserProgress(user.id);

      setSessionCookie(req, res, user.id);
      res.redirect(302, '/?auth_sso=google_ok');
    } catch (err) {
      console.error('[auth/google/callback]', err);
      res.redirect(302, '/?auth_error=google_failed');
    }
  });

  router.post('/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.get('/progress', requireAccessGate, requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const progress = await db.getUserProgress(req.authUser!.id);
      res.json({ progress });
    } catch (err) {
      console.error('[progress/get]', err);
      res.status(500).json({ error: 'Fortschritt konnte nicht geladen werden.' });
    }
  });

  router.put('/progress', requireAccessGate, requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const incoming = sanitizeProgressPayload(req.body?.progress ?? req.body);
      if (!incoming) {
        res.status(400).json({ error: 'Ungültiges Fortschritts-Format.' });
        return;
      }
      const saved = await db.saveUserProgress(req.authUser!.id, incoming);
      res.json({ progress: saved });
    } catch (err) {
      console.error('[progress/put]', err);
      res.status(500).json({ error: 'Fortschritt konnte nicht gespeichert werden.' });
    }
  });

  router.post('/coach/evaluate', coachRateLimiter, requireAccessGate, async (req: AuthenticatedRequest, res) => {
    try {
      const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
      const submission = typeof req.body?.submission === 'string' ? req.body.submission.trim() : '';

      const mod = MODULE_MAP[moduleId as ModuleId];
      if (!mod) {
        res.status(400).json({ error: 'Unbekanntes Modul für Coach-Bewertung.' });
        return;
      }
      if (submission.length < 15) {
        res.status(400).json({
          error:
            'Bitte schreibe mindestens einen kurzen Entwurf (ab 15 Zeichen), damit der KI-Coach konkretes Feedback geben kann.',
        });
        return;
      }

      const evaluation = await evaluatePracticeSubmission(mod, submission);
      await db.saveCoachReview({
        userId: req.authUser?.id ?? null,
        moduleId: mod.id,
        submission,
        evaluation,
      });

      res.json({ evaluation });
    } catch (err) {
      console.error('[coach/evaluate]', err);
      res.status(500).json({ error: 'Coach-Auswertung fehlgeschlagen.' });
    }
  });

  router.get(
    '/coach/history/:moduleId',
    requireAccessGate,
    requireAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        const moduleId = req.params.moduleId as ModuleId;
        if (!MODULE_MAP[moduleId]) {
          res.status(400).json({ error: 'Unbekanntes Modul.' });
          return;
        }
        const reviews = await db.listCoachReviews(req.authUser!.id, moduleId);
        res.json({ reviews });
      } catch (err) {
        console.error('[coach/history]', err);
        res.status(500).json({ error: 'Historie konnte nicht geladen werden.' });
      }
    }
  );

  router.post(
    '/tutor/socratic',
    tutorRateLimiter,
    requireAccessGate,
    async (req: AuthenticatedRequest, res) => {
      try {
        const moduleId =
          typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
        const mod = MODULE_MAP[moduleId as ModuleId];
        if (!mod) {
          res.status(400).json({ error: 'Unbekanntes Modul für den Sokratischen Check.' });
          return;
        }

        const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
        const messages = rawMessages
          .slice(0, 24)
          .filter(
            (m: unknown): m is { role: 'tutor' | 'user'; content: string } =>
              Boolean(m) &&
              typeof m === 'object' &&
              ((m as { role?: unknown }).role === 'tutor' ||
                (m as { role?: unknown }).role === 'user') &&
              typeof (m as { content?: unknown }).content === 'string'
          )
          .map((m: { role: 'tutor' | 'user'; content: string }) => ({
            role: m.role,
            content: m.content.trim().slice(0, 2000),
          }))
          .filter((m: { role: 'tutor' | 'user'; content: string }) => m.content.length > 0);

        const practiceDraft =
          typeof req.body?.practiceDraft === 'string'
            ? req.body.practiceDraft.trim().slice(0, 3000)
            : '';

        const turn = await runSocraticTutorTurn({
          module: mod,
          messages,
          practiceDraft,
        });

        res.json({ turn });
      } catch (err) {
        console.error('[tutor/socratic]', err);
        res.status(500).json({ error: 'Sokratischer Tutor konnte nicht antworten.' });
      }
    }
  );

  return router;
}
