import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.js';
import type { AuthUser } from '../shared/types.js';

export const SESSION_COOKIE_NAME = 'aai_session';
export const ACCESS_COOKIE_NAME = 'aai_access';
export const OAUTH_STATE_COOKIE_NAME = 'aai_oauth_state';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const OAUTH_STATE_TTL_SECONDS = 60 * 10; // 10 minutes

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let warnedMissingSecret = false;

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 12) {
    return configured;
  }
  if (!warnedMissingSecret) {
    warnedMissingSecret = true;
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[auth] Hinweis: SESSION_SECRET nicht gesetzt — nutze prozessgebundenen Zufallsschlüssel. Für dauerhafte Sessions in Produktion bitte SESSION_SECRET setzen.'
      );
    }
  }
  return RUNTIME_FALLBACK_SECRET;
}

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

export function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve) => {
    const [salt, keyHex] = storedHash.split(':');
    if (!salt || !keyHex) return resolve(false);
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return resolve(false);
      const storedBuf = Buffer.from(keyHex, 'hex');
      if (storedBuf.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(storedBuf, derivedKey));
    });
  });
}

function signToken(payloadObj: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T & {
      exp?: number;
    };
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isSecureRequest(req: Request): boolean {
  if (req.secure) return true;
  const xfProto = req.headers['x-forwarded-proto'];
  return typeof xfProto === 'string' && xfProto.includes('https');
}

export function setSessionCookie(req: Request, res: Response, userId: number): void {
  const token = signToken({
    uid: userId,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: '/',
  });
}

export function clearSessionCookie(req: Request, res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
  });
}

export function setAccessCookie(req: Request, res: Response, code: string): void {
  const digest = crypto.createHash('sha256').update(code).digest('hex');
  const token = signToken({
    accessDigest: digest,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  res.cookie(ACCESS_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: '/',
  });
}

export function setOAuthStateCookie(
  req: Request,
  res: Response,
  payload: { state: string; codeVerifier: string; redirectUri: string }
): void {
  const token = signToken({
    ...payload,
    exp: Date.now() + OAUTH_STATE_TTL_SECONDS * 1000,
  });
  res.cookie(OAUTH_STATE_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    maxAge: OAUTH_STATE_TTL_SECONDS * 1000,
    path: '/',
  });
}

export function readAndClearOAuthStateCookie(
  req: Request,
  res: Response
): { state: string; codeVerifier: string; redirectUri: string } | null {
  const cookies = parseCookies(req);
  const raw = cookies[OAUTH_STATE_COOKIE_NAME];
  res.clearCookie(OAUTH_STATE_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
  });

  const parsed = verifyToken<{
    state?: string;
    codeVerifier?: string;
    redirectUri?: string;
  }>(raw);

  if (!parsed?.state || !parsed.codeVerifier || !parsed.redirectUri) {
    return null;
  }
  return {
    state: parsed.state,
    codeVerifier: parsed.codeVerifier,
    redirectUri: parsed.redirectUri,
  };
}

export function isAccessGateRequired(): boolean {
  return Boolean(process.env.APP_ACCESS_CODE?.trim());
}

export function isAccessUnlocked(req: Request): boolean {
  const expected = process.env.APP_ACCESS_CODE?.trim();
  if (!expected) return true;
  const cookies = parseCookies(req);
  const parsed = verifyToken<{ accessDigest?: string }>(cookies[ACCESS_COOKIE_NAME]);
  if (!parsed?.accessDigest) return false;
  const expectedDigest = crypto.createHash('sha256').update(expected).digest('hex');
  const a = Buffer.from(parsed.accessDigest);
  const b = Buffer.from(expectedDigest);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyAccessCodeInput(input: string): boolean {
  const expected = process.env.APP_ACCESS_CODE?.trim();
  if (!expected) return true;
  const a = Buffer.from(input.trim(), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUser | null;
}

export async function attachAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookies = parseCookies(req);
    const parsed = verifyToken<{ uid?: number }>(cookies[SESSION_COOKIE_NAME]);
    if (!parsed?.uid) {
      req.authUser = null;
      return next();
    }
    const stored = await db.findUserById(parsed.uid);
    if (!stored) {
      req.authUser = null;
      return next();
    }
    req.authUser = {
      id: stored.id,
      email: stored.email,
      displayName: stored.displayName,
      authProvider: stored.authProvider,
      avatarUrl: stored.avatarUrl,
      createdAt: stored.createdAt,
    };
    next();
  } catch {
    req.authUser = null;
    next();
  }
}

export function requireAccessGate(req: Request, res: Response, next: NextFunction): void {
  if (!isAccessUnlocked(req)) {
    res.status(403).json({
      error: 'Zugangscode erforderlich. Bitte gib den APP_ACCESS_CODE ein.',
      code: 'ACCESS_GATE_REQUIRED',
    });
    return;
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({
      error: 'Nicht angemeldet. Bitte melde dich an, um Fortschritt zu synchronisieren.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  next();
}
