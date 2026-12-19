export interface GeminiPart {
  text?: string;
  thought?: boolean;
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export class GeminiRequestError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly retryable: boolean;
  readonly retryAfterMs?: number;

  constructor(
    message: string,
    opts: { status?: number; code?: string; retryable: boolean; retryAfterMs?: number }
  ) {
    super(message);
    this.name = 'GeminiRequestError';
    this.status = opts.status;
    this.code = opts.code;
    this.retryable = opts.retryable;
    this.retryAfterMs = opts.retryAfterMs;
  }
}

export function extractGeminiResponseText(data: unknown): string {
  const candidates = (data as { candidates?: Array<{ content?: { parts?: GeminiPart[] } }> })
    ?.candidates;
  const parts = candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    return '';
  }

  const outputParts = parts
    .filter((p) => p && p.thought !== true && typeof p.text === 'string' && p.text.trim().length > 0)
    .map((p) => p.text!.trim());

  if (outputParts.length > 0) {
    return outputParts.join('\n');
  }

  return parts
    .filter((p) => p && typeof p.text === 'string' && p.text.trim().length > 0)
    .map((p) => p.text!.trim())
    .join('\n');
}

export function extractJsonObjectFromText<T>(text: string, label: string): T {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error(`Leere JSON-Antwort in ${label}`);
  }
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1]!.trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as T;
    }
    throw new Error(`Ungültiges JSON in ${label}`);
  }
}

export function formatProviderFailureHint(err: unknown): string {
  const status = err instanceof GeminiRequestError ? err.status : undefined;
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const lower = msg.toLowerCase();

  if (status === 429 || /\bhttp 429\b|resource_exhausted|rate limit|quota/i.test(msg)) {
    return 'Rate-Limit/Kontingent (HTTP 429) – kurz 15–30 Sek. warten';
  }
  if (status === 401 || status === 403 || /\bhttp 40[13]\b|api_key_invalid|permission_denied|access_token_type_unsupported/i.test(msg)) {
    return 'API-Key/Berechtigung abgelehnt (HTTP 401/403) – GEMINI_API_KEY prüfen';
  }
  if (status === 404 || /\bhttp 404\b|not found/i.test(msg)) {
    return 'Modell nicht gefunden (HTTP 404) – GEMINI_MODEL prüfen';
  }
  if (status === 400 || /\bhttp 400\b/.test(msg)) {
    return 'Anfrageformat abgelehnt (HTTP 400)';
  }
  if ((status !== undefined && status >= 500) || /\bhttp 5\d\d\b|overloaded|unavailable/i.test(msg)) {
    return 'Google-Server kurz überlastet (HTTP 5xx)';
  }
  if (
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('aborterror') ||
    (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError'))
  ) {
    return 'Zeitüberschreitung (Timeout)';
  }
  if (lower.includes('json') || err instanceof SyntaxError) {
    return 'Ungültiges Antwortformat';
  }
  return 'Netzwerk-/API-Störung';
}

function parseRetryAfterMs(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const seconds = Number(headerValue.trim());
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(4500, Math.round(seconds * 1000));
  }
  return undefined;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeSnippet(text: string, apiKey: string): string {
  let clean = text.replace(/\s+/g, ' ').trim().slice(0, 240);
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean;
}

function getCandidateModels(primaryModel: string): string[] {
  const rawFallback = process.env.GEMINI_FALLBACK_MODEL?.trim();
  if (rawFallback?.toLowerCase() === 'off') {
    return [primaryModel];
  }
  const fallbackModel =
    rawFallback ||
    (primaryModel === 'gemini-3.5-flash-lite' ? 'gemini-3.8-flash' : 'gemini-3.5-flash-lite');
  return fallbackModel !== primaryModel ? [primaryModel, fallbackModel] : [primaryModel];
}

export interface CallGeminiJsonOptions {
  modelName: string;
  system: string;
  contents: GeminiContent[];
  responseSchema: Record<string, unknown>;
  legacyTemperature?: number;
  timeoutMs?: number;
  label: string;
  apiBaseUrl?: string;
  apiKey?: string;
}

async function callSingleGeminiModel<T>(params: {
  model: string;
  baseUrl: string;
  apiKey: string;
  system: string;
  contents: GeminiContent[];
  responseSchema: Record<string, unknown>;
  useSchema: boolean;
  legacyTemperature?: number;
  timeoutMs: number;
  label: string;
}): Promise<T> {
  const url = `${params.baseUrl}/v1beta/models/${encodeURIComponent(params.model)}:generateContent`;
  const generationConfig: Record<string, unknown> = {
    responseMimeType: 'application/json',
  };
  if (params.useSchema) {
    generationConfig.responseSchema = params.responseSchema;
  }
  if (params.legacyTemperature !== undefined && /^gemini-[12]\./.test(params.model)) {
    generationConfig.temperature = params.legacyTemperature;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': params.apiKey,
      },
      signal: AbortSignal.timeout(params.timeoutMs),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.system }] },
        contents: params.contents,
        generationConfig,
      }),
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Netzwerkfehler';
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    throw new GeminiRequestError(
      isTimeout
        ? `Gemini Timeout (${params.model})`
        : `Gemini Netzwerkfehler (${params.model}): ${sanitizeSnippet(rawMsg, params.apiKey)}`,
      {
        code: isTimeout ? 'TIMEOUT' : 'NETWORK',
        retryable: true,
      }
    );
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const snippet = sanitizeSnippet(errText, params.apiKey);
    const retryAfterMs = parseRetryAfterMs(res.headers.get('retry-after'));
    const retryable = res.status === 429 || res.status >= 500;
    throw new GeminiRequestError(
      `Gemini HTTP ${res.status} (${params.model})${snippet ? `: ${snippet}` : ''}`,
      {
        status: res.status,
        retryable,
        retryAfterMs,
      }
    );
  }

  const data = (await res.json()) as unknown;
  const text = extractGeminiResponseText(data);
  try {
    return extractJsonObjectFromText<T>(text, params.label);
  } catch (err) {
    const msg = err instanceof Error ? err.message : `Ungültiges JSON in ${params.label}`;
    throw new GeminiRequestError(msg, {
      code: 'INVALID_JSON',
      retryable: true,
    });
  }
}

export async function callGeminiJson<T>(
  options: CallGeminiJsonOptions
): Promise<{ parsed: T; usedModel: string }> {
  const apiKey = (options.apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    throw new GeminiRequestError('GEMINI_API_KEY fehlt', {
      status: 401,
      retryable: false,
    });
  }

  const baseUrl = (
    options.apiBaseUrl ??
    process.env.GEMINI_BASE_URL ??
    'https://generativelanguage.googleapis.com'
  )
    .trim()
    .replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? 25_000;
  const candidates = getCandidateModels(options.modelName.trim());

  let lastError: unknown;

  for (let mIdx = 0; mIdx < candidates.length; mIdx++) {
    const model = candidates[mIdx]!;
    const backoffSchedule = mIdx === 0 ? [900, 2100] : [900];
    const maxAttempts = backoffSchedule.length + 1;
    let useSchema = true;
    let schemaHealed = false;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const parsed = await callSingleGeminiModel<T>({
          model,
          baseUrl,
          apiKey,
          system: options.system,
          contents: options.contents,
          responseSchema: options.responseSchema,
          useSchema,
          legacyTemperature: options.legacyTemperature,
          timeoutMs,
          label: options.label,
        });
        return { parsed, usedModel: model };
      } catch (err) {
        lastError = err;

        // Auto-heal once if the model rejects responseSchema with HTTP 400
        if (err instanceof GeminiRequestError && err.status === 400 && useSchema && !schemaHealed) {
          useSchema = false;
          schemaHealed = true;
          attempt -= 1;
          continue;
        }

        // Auth errors never succeed by retrying or switching models
        if (err instanceof GeminiRequestError && (err.status === 401 || err.status === 403)) {
          throw err;
        }

        // Missing model: jump directly to fallback model
        if (err instanceof GeminiRequestError && err.status === 404) {
          break;
        }

        const isRetryable = err instanceof GeminiRequestError ? err.retryable : false;
        const hasMoreAttempts = attempt < maxAttempts - 1;
        if (!isRetryable || !hasMoreAttempts) {
          break;
        }

        const delayMs =
          (err instanceof GeminiRequestError && err.retryAfterMs) || backoffSchedule[attempt]!;
        await sleep(delayMs);
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new GeminiRequestError('Gemini-Aufruf fehlgeschlagen', { retryable: false });
}
