import crypto from 'node:crypto';
import type { Request } from 'express';

export interface GoogleUserProfile {
  sub: string;
  email: string;
  name: string;
  picture: string | null;
}

export function isGoogleSsoConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getPublicBaseUrl(req: Request): string {
  const configured = process.env.APP_PUBLIC_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const host = req.get('host') || 'localhost:3001';
  const proto = req.protocol || 'http';
  return `${proto}://${host}`;
}

export function getGoogleCallbackUrl(req: Request): string {
  return `${getPublicBaseUrl(req)}/api/auth/google/callback`;
}

export function isEmailAllowedForGoogleSso(email: string): boolean {
  const raw =
    process.env.ALLOWED_EMAILS?.trim() || process.env.GOOGLE_ALLOWED_EMAILS?.trim();
  if (!raw) return true;

  const normalized = email.trim().toLowerCase();
  const entries = raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (entries.length === 0) return true;

  return entries.some((rule) => {
    if (rule.startsWith('@')) {
      return normalized.endsWith(rule);
    }
    return normalized === rule;
  });
}

export const isEmailAllowed = isEmailAllowedForGoogleSso;

export function createPkcePair(): {
  state: string;
  codeVerifier: string;
  codeChallenge: string;
} {
  const state = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');

  return { state, codeVerifier, codeChallenge };
}

export function buildGoogleAuthorizeUrl(params: {
  redirectUri: string;
  state: string;
  codeChallenge: string;
}): string {
  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', params.state);
  url.searchParams.set('code_challenge', params.codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');
  return url.toString();
}

export async function exchangeGoogleCodeAndFetchProfile(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<GoogleUserProfile> {
  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!.trim();

  const body = new URLSearchParams({
    code: params.code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: params.redirectUri,
    grant_type: 'authorization_code',
    code_verifier: params.codeVerifier,
  });

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal: AbortSignal.timeout(15_000),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => '');
    throw new Error(`Google Token Exchange HTTP ${tokenRes.status}: ${errText.slice(0, 200)}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error('Kein access_token von Google erhalten.');
  }

  const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!profileRes.ok) {
    throw new Error(`Google Userinfo HTTP ${profileRes.status}`);
  }

  const profile = (await profileRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!profile.sub || !profile.email) {
    throw new Error('Google-Profil unvollständig (sub oder email fehlt).');
  }
  if (profile.email_verified !== true) {
    throw new Error('Google-E-Mail-Adresse ist nicht verifiziert.');
  }

  const email = profile.email.trim().toLowerCase();
  const displayName =
    typeof profile.name === 'string' && profile.name.trim().length >= 2
      ? profile.name.trim()
      : email.split('@')[0] || 'Google Nutzer';

  return {
    sub: profile.sub,
    email,
    name: displayName,
    picture: typeof profile.picture === 'string' ? profile.picture : null,
  };
}
