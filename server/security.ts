import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { lookup as lookupGeoIp } from 'geoip-country';
import { isAccessGateRequired, isAccessUnlocked } from './auth.js';

const DEFAULT_BLOCKED_COUNTRIES = ['CN', 'IR', 'IQ', 'KP', 'RU', 'BY', 'SY'];

const ALWAYS_PUBLIC_PATHS = new Set(['/api/health', '/robots.txt']);

const SCANNER_PATH_PATTERNS = [
  /^\/\.env/i,
  /^\/\.git/i,
  /^\/\.aws/i,
  /^\/wp-login/i,
  /^\/wp-admin/i,
  /^\/wp-content/i,
  /^\/wp-includes/i,
  /^\/xmlrpc\.php/i,
  /^\/phpmyadmin/i,
  /^\/phpinfo/i,
  /^\/cgi-bin/i,
  /^\/actuator/i,
  /^\/vendor\/phpunit/i,
];

const BLOCKED_BOT_UA_REGEX =
  /(GPTBot|ChatGPT-User|OAI-SearchBot|CCBot|Bytespider|ClaudeBot|Claude-Web|anthropic-ai|Google-Extended|PerplexityBot|Amazonbot|Applebot-Extended|Meta-ExternalAgent|FacebookBot|SemrushBot|AhrefsBot|MJ12bot|DotBot|BLEXBot|PetalBot|Sogou|Baiduspider|YandexBot|DataForSeoBot|Scrapy|sqlmap|nikto|nmap|masscan|zgrab|dirbuster|gobuster|nuclei|python-requests|aiohttp|libwww-perl|HeadlessChrome)/i;

const ASSET_EXTENSION_REGEX =
  /\.(js|mjs|css|map|json|svg|png|jpg|jpeg|webp|ico|woff2?|ttf|txt)$/i;

export function extractClientIp(req: Request): string {
  const raw = req.ip || req.socket?.remoteAddress || '';
  return raw.replace(/^::ffff:/i, '').trim();
}

export function isPrivateOrLoopbackIp(ip: string): boolean {
  if (!ip) return true;
  if (ip === '::1' || ip === '0:0:0:0:0:0:0:1') return true;
  const lower = ip.toLowerCase();
  if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:')) {
    return true;
  }

  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {
    return false;
  }
  const [a, b] = parts;
  if (a === 127 || a === 10 || a === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

function parseCountryList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{2}$/.test(c));
}

export function getGeoConfig(): {
  mode: 'allowlist' | 'blocklist' | 'off';
  allowedCountries: string[];
  blockedCountries: string[];
} {
  const allowedRaw = process.env.ALLOWED_COUNTRIES?.trim();
  if (allowedRaw) {
    const allowedCountries = parseCountryList(allowedRaw);
    if (allowedCountries.length > 0) {
      return {
        mode: 'allowlist',
        allowedCountries,
        blockedCountries: [],
      };
    }
  }

  const blockedRaw = process.env.BLOCKED_COUNTRIES?.trim();
  if (blockedRaw) {
    const lower = blockedRaw.toLowerCase();
    if (lower === 'none' || lower === 'off' || lower === 'false') {
      return { mode: 'off', allowedCountries: [], blockedCountries: [] };
    }
    const blockedCountries = parseCountryList(blockedRaw);
    return {
      mode: blockedCountries.length > 0 ? 'blocklist' : 'off',
      allowedCountries: [],
      blockedCountries,
    };
  }

  return {
    mode: 'blocklist',
    allowedCountries: [],
    blockedCountries: DEFAULT_BLOCKED_COUNTRIES,
  };
}

function resolveCountryCode(req: Request, ip: string): string | null {
  const cfHeader = req.headers['cf-ipcountry'];
  if (typeof cfHeader === 'string') {
    const code = cfHeader.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1') {
      return code;
    }
  }
  const found = lookupGeoIp(ip);
  return found?.country?.toUpperCase() ?? null;
}

function sendForbidden(req: Request, res: Response, message: string): void {
  if (req.path.startsWith('/api/')) {
    res.status(403).json({ error: message, code: 'FORBIDDEN' });
    return;
  }
  res.status(403).type('text/plain').send(message);
}

export function botAndScannerBlocker(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (process.env.BLOCK_BOTS?.trim().toLowerCase() === 'false') {
    return next();
  }
  if (ALWAYS_PUBLIC_PATHS.has(req.path)) {
    return next();
  }

  if (SCANNER_PATH_PATTERNS.some((pattern) => pattern.test(req.path))) {
    sendForbidden(req, res, 'Zugriff verweigert.');
    return;
  }

  const ua = req.headers['user-agent'];
  if (typeof ua === 'string' && BLOCKED_BOT_UA_REGEX.test(ua)) {
    sendForbidden(req, res, 'Automatisierte Crawler und Scanner sind nicht zugelassen.');
    return;
  }

  next();
}

export function geoIpFilter(req: Request, res: Response, next: NextFunction): void {
  if (ALWAYS_PUBLIC_PATHS.has(req.path)) {
    return next();
  }

  const geo = getGeoConfig();
  if (geo.mode === 'off') {
    return next();
  }

  const ip = extractClientIp(req);
  if (isPrivateOrLoopbackIp(ip)) {
    return next();
  }

  const country = resolveCountryCode(req, ip);

  if (geo.mode === 'allowlist') {
    if (!country || !geo.allowedCountries.includes(country)) {
      sendForbidden(
        req,
        res,
        'Zugriff aus dieser Region ist durch die Sicherheitsrichtlinie gesperrt.'
      );
      return;
    }
    return next();
  }

  if (country && geo.blockedCountries.includes(country)) {
    sendForbidden(
      req,
      res,
      'Zugriff aus dieser Region ist durch die Sicherheitsrichtlinie gesperrt.'
    );
    return;
  }

  next();
}

function shouldSkipRateLimit(): boolean {
  return process.env.DISABLE_RATE_LIMIT?.trim().toLowerCase() === 'true';
}

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false, xForwardedForHeader: false },
  skip: (req) => shouldSkipRateLimit() || ALWAYS_PUBLIC_PATHS.has(req.path),
  message: {
    error: 'Zu viele Anfragen in kurzer Zeit. Bitte warte einige Minuten.',
    code: 'RATE_LIMITED',
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false, xForwardedForHeader: false },
  skip: () => shouldSkipRateLimit(),
  message: {
    error: 'Zu viele Anmelde- oder Code-Versuche. Bitte warte 15 Minuten.',
    code: 'AUTH_RATE_LIMITED',
  },
});

export const coachRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false, xForwardedForHeader: false },
  skip: () => shouldSkipRateLimit(),
  message: {
    error: 'Zu viele KI-Coach-Anfragen in kurzer Zeit. Bitte kurz warten.',
    code: 'COACH_RATE_LIMITED',
  },
});

export const tutorRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  validate: { trustProxy: false, xForwardedForHeader: false },
  skip: () => shouldSkipRateLimit(),
  message: {
    error: 'Zu viele Socratic-Tutor-Anfragen in kurzer Zeit. Bitte kurz warten.',
    code: 'TUTOR_RATE_LIMITED',
  },
});

const GATE_BYPASS_PATHS = new Set([
  '/api/health',
  '/robots.txt',
  '/api/auth/unlock-access',
  '/api/auth/me',
  '/api/auth/google/callback',
]);

export function isPublicRegistrationAllowed(): boolean {
  return process.env.ALLOW_REGISTRATION?.trim().toLowerCase() !== 'false';
}

function renderHardAccessGateHtml(): string {
  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
    <title>Privater Bereich</title>
    <style>
      :root {
        color-scheme: light dark;
        --bg: #f6f8fb;
        --card: #ffffff;
        --border: #e2e8f0;
        --text: #0f172a;
        --muted: #475569;
        --accent: #0b57d0;
        --accent-fg: #ffffff;
        --danger: #c5221f;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --bg: #0b0f14;
          --card: #131922;
          --border: #253041;
          --text: #f1f5f9;
          --muted: #94a3b8;
          --accent: #6ea8fe;
          --accent-fg: #081221;
          --danger: #f28b82;
        }
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 1.25rem;
        background: var(--bg);
        color: var(--text);
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .gate-card {
        width: 100%;
        max-width: 26rem;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 1rem;
        padding: 1.75rem;
        box-shadow: 0 10px 30px rgb(0 0 0 / 0.12);
      }
      h1 {
        margin: 0 0 0.5rem;
        font-size: 1.125rem;
        font-weight: 600;
      }
      p {
        margin: 0 0 1.25rem;
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--muted);
      }
      label {
        display: block;
        font-size: 0.75rem;
        font-weight: 600;
        margin-bottom: 0.375rem;
      }
      input {
        width: 100%;
        padding: 0.65rem 0.75rem;
        border-radius: 0.65rem;
        border: 1px solid var(--border);
        background: var(--bg);
        color: var(--text);
        font-size: 0.9375rem;
      }
      button {
        margin-top: 0.9rem;
        width: 100%;
        padding: 0.7rem 1rem;
        border: 0;
        border-radius: 0.65rem;
        background: var(--accent);
        color: var(--accent-fg);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
      }
      button:disabled { opacity: 0.65; cursor: wait; }
      .err {
        margin-top: 0.75rem;
        font-size: 0.8rem;
        color: var(--danger);
        min-height: 1.2em;
      }
    </style>
  </head>
  <body>
    <main class="gate-card">
      <h1>Privater Bereich</h1>
      <p>Ausschließlich privater, nicht-öffentlicher Zugang. Kein öffentliches oder geschäftsmäßiges Angebot.</p>
      <form id="gate-form">
        <label for="access-code">Zugangscode</label>
        <input id="access-code" name="code" type="password" required autofocus autocomplete="current-password" />
        <button id="submit-btn" type="submit">Freischalten</button>
        <div id="err-msg" class="err" role="alert"></div>
      </form>
    </main>
    <script>
      const form = document.getElementById('gate-form');
      const input = document.getElementById('access-code');
      const btn = document.getElementById('submit-btn');
      const err = document.getElementById('err-msg');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.textContent = '';
        btn.disabled = true;
        try {
          const res = await fetch('/api/auth/unlock-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ code: input.value }),
          });
          if (res.ok) {
            window.location.reload();
            return;
          }
          const data = await res.json().catch(() => ({}));
          err.textContent = data.error || 'Zugangscode ungültig.';
        } catch {
          err.textContent = 'Verbindungsfehler. Bitte erneut versuchen.';
        } finally {
          btn.disabled = false;
        }
      });
    </script>
  </body>
</html>`;
}

export function hardAccessGateMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const hardGateEnabled =
    isAccessGateRequired() &&
    process.env.HARD_ACCESS_GATE?.trim().toLowerCase() !== 'false';

  if (!hardGateEnabled) {
    return next();
  }

  if (GATE_BYPASS_PATHS.has(req.path) || isAccessUnlocked(req)) {
    return next();
  }

  if (req.path.startsWith('/api/')) {
    res.status(403).json({
      error: 'Zugangscode erforderlich. Bitte gib den APP_ACCESS_CODE ein.',
      code: 'ACCESS_GATE_REQUIRED',
    });
    return;
  }

  if (req.path.startsWith('/assets/') || ASSET_EXTENSION_REGEX.test(req.path)) {
    res.status(403).type('text/plain').send('Zugangscode erforderlich.');
    return;
  }

  res
    .status(200)
    .setHeader('Cache-Control', 'no-store')
    .type('text/html; charset=utf-8')
    .send(renderHardAccessGateHtml());
}

export function getSecuritySummary(): {
  botBlocking: boolean;
  geoMode: 'allowlist' | 'blocklist' | 'off';
  allowedCountries: string[];
  blockedCountries: string[];
  hardAccessGate: boolean;
  rateLimiting: boolean;
  publicRegistration: boolean;
} {
  const geo = getGeoConfig();
  return {
    botBlocking: process.env.BLOCK_BOTS?.trim().toLowerCase() !== 'false',
    geoMode: geo.mode,
    allowedCountries: geo.allowedCountries,
    blockedCountries: geo.blockedCountries,
    hardAccessGate:
      isAccessGateRequired() &&
      process.env.HARD_ACCESS_GATE?.trim().toLowerCase() !== 'false',
    rateLimiting: !shouldSkipRateLimit(),
    publicRegistration: isPublicRegistrationAllowed(),
  };
}
