import type { CoachEvaluation, CoachProvider, CurriculumModule } from '../shared/types.js';
import { callGeminiJson, formatProviderFailureHint } from './gemini.js';

export function getConfiguredCoachProvider(): {
  provider: CoachProvider;
  modelName: string;
} {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return {
      provider: 'gemini',
      modelName: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
    };
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return {
      provider: 'openai',
      modelName: process.env.OPENAI_MODEL?.trim() || 'gpt-6-luna',
    };
  }
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    return {
      provider: 'anthropic',
      modelName: process.env.ANTHROPIC_MODEL?.trim() || 'claude-haiku-5-5',
    };
  }
  return {
    provider: 'local-rubric',
    modelName: 'Local Rubric Coach v1',
  };
}

interface RawCoachJson {
  score?: unknown;
  verdict?: unknown;
  summary?: unknown;
  metCriteria?: unknown;
  openCriteria?: unknown;
  strengths?: unknown;
  gaps?: unknown;
  nextTip?: unknown;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((s) => s.trim())
    .slice(0, 8);
}

function extractJsonObject(text: string): RawCoachJson {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as RawCoachJson;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as RawCoachJson;
    }
    throw new Error('Ungültiges JSON in Coach-Antwort');
  }
}

function normalizeEvaluation(
  raw: RawCoachJson,
  provider: CoachProvider,
  modelName: string,
  fallbackNote?: string
): CoachEvaluation {
  const numericScore =
    typeof raw.score === 'number' && Number.isFinite(raw.score)
      ? Math.max(0, Math.min(100, Math.round(raw.score)))
      : 72;

  let verdict: CoachEvaluation['verdict'] = 'Solide Basis';
  if (raw.verdict === 'Stark' || raw.verdict === 'Solide Basis' || raw.verdict === 'Ausbaufähig') {
    verdict = raw.verdict;
  } else if (numericScore >= 80) {
    verdict = 'Stark';
  } else if (numericScore < 55) {
    verdict = 'Ausbaufähig';
  }

  return {
    score: numericScore,
    verdict,
    summary:
      typeof raw.summary === 'string' && raw.summary.trim()
        ? raw.summary.trim()
        : 'Strukturierte Auswertung deiner Praxislösung anhand der Modul-Kriterien.',
    metCriteria: toStringArray(raw.metCriteria),
    openCriteria: toStringArray(raw.openCriteria),
    strengths: toStringArray(raw.strengths),
    gaps: toStringArray(raw.gaps),
    nextTip:
      typeof raw.nextTip === 'string' && raw.nextTip.trim()
        ? raw.nextTip.trim()
        : 'Ergänze noch konkrete Zahlen, klare Verantwortlichkeiten und Sicherheits- bzw. Prüfpunkte.',
    provider,
    modelName,
    evaluatedAt: new Date().toISOString(),
    fallbackNote,
  };
}

function buildPrompts(module: CurriculumModule, submission: string): {
  system: string;
  user: string;
} {
  const criteriaList = module.practiceTask.successCriteria
    .map((c, idx) => `${idx + 1}. ${c}`)
    .join('\n');

  const system = `Du bist ein erfahrener AI-Transformation-Coach für Digital Project Manager und Transformation Leads im DACH-Raum.
Bewerte die Praxis-Einreichung konstruktiv, konkret, praxisnah und auf Deutsch.
Antworte AUSSCHLIESSLICH mit einem gültigen JSON-Objekt im exakt folgenden Schema:
{
  "score": <Zahl 0-100>,
  "verdict": "Stark" | "Solide Basis" | "Ausbaufähig",
  "summary": "<2 prägnante Sätze Gesamtfazit>",
  "metCriteria": ["<exaktes oder sinngemäß erfülltes Kriterium>", ...],
  "openCriteria": ["<noch fehlendes oder zu schwaches Kriterium>", ...],
  "strengths": ["<konkrete Stärke im Entwurf>", ...],
  "gaps": ["<konkrete Verbesserungslücke>", ...],
  "nextTip": "<ein konkreter nächster Schreib- oder Architektur-Tipp>"
}`;

  const user = `Modul: ${module.id} — ${module.title}
Aufgabentitel: ${module.practiceTask.title}
Szenario: ${module.practiceTask.scenario}
Aufgabe: ${module.practiceTask.prompt}

Success-Kriterien:
${criteriaList}

Einreichung des Lernenden:
"""
${submission.slice(0, 8000)}
"""`;

  return { system, user };
}

const COACH_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    score: { type: 'INTEGER' },
    verdict: { type: 'STRING', enum: ['Stark', 'Solide Basis', 'Ausbaufähig'] },
    summary: { type: 'STRING' },
    metCriteria: { type: 'ARRAY', items: { type: 'STRING' } },
    openCriteria: { type: 'ARRAY', items: { type: 'STRING' } },
    strengths: { type: 'ARRAY', items: { type: 'STRING' } },
    gaps: { type: 'ARRAY', items: { type: 'STRING' } },
    nextTip: { type: 'STRING' },
  },
  required: [
    'score',
    'verdict',
    'summary',
    'metCriteria',
    'openCriteria',
    'strengths',
    'gaps',
    'nextTip',
  ],
};

async function callGemini(
  module: CurriculumModule,
  submission: string,
  modelName: string
): Promise<CoachEvaluation> {
  const { system, user } = buildPrompts(module, submission);
  const { parsed, usedModel } = await callGeminiJson<RawCoachJson>({
    modelName,
    system,
    contents: [{ role: 'user', parts: [{ text: user }] }],
    responseSchema: COACH_RESPONSE_SCHEMA,
    legacyTemperature: 0.2,
    timeoutMs: 25_000,
    label: 'Coach-Antwort',
  });
  return normalizeEvaluation(parsed, 'gemini', usedModel);
}

async function callOpenAI(
  module: CurriculumModule,
  submission: string,
  modelName: string
): Promise<CoachEvaluation> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const { system, user } = buildPrompts(module, submission);

  const useLegacyOpenAiTemp = /^gpt-4/i.test(modelName);
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      model: modelName,
      ...(useLegacyOpenAiTemp ? { temperature: 0.2 } : {}),
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });

  if (!res.ok) {
    const errSnippet = (await res.text().catch(() => '')).slice(0, 200);
    throw new Error(`OpenAI HTTP ${res.status}${errSnippet ? `: ${errSnippet}` : ''}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content ?? '';
  return normalizeEvaluation(extractJsonObject(text), 'openai', modelName);
}

async function callAnthropic(
  module: CurriculumModule,
  submission: string,
  modelName: string
): Promise<CoachEvaluation> {
  const apiKey = process.env.ANTHROPIC_API_KEY!.trim();
  const { system, user } = buildPrompts(module, submission);

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2026-10-21',
    },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      model: modelName,
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });

  if (!res.ok) {
    const errSnippet = (await res.text().catch(() => '')).slice(0, 200);
    throw new Error(`Anthropic HTTP ${res.status}${errSnippet ? `: ${errSnippet}` : ''}`);
  }
  const data = (await res.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const text = data.content?.find((c) => c.type === 'text')?.text ?? '';
  return normalizeEvaluation(extractJsonObject(text), 'anthropic', modelName);
}

const STOP_WORDS = new Set([
  'aber',
  'alle',
  'allem',
  'allen',
  'aller',
  'alles',
  'also',
  'auch',
  'auf',
  'aus',
  'beim',
  'beide',
  'beiden',
  'bereits',
  'damit',
  'dann',
  'dass',
  'dazu',
  'dein',
  'deine',
  'deinem',
  'deinen',
  'dem',
  'den',
  'der',
  'des',
  'dessen',
  'die',
  'dies',
  'diese',
  'diesem',
  'diesen',
  'dieser',
  'doch',
  'durch',
  'eine',
  'einem',
  'einen',
  'einer',
  'eines',
  'für',
  'gegen',
  'gibt',
  'habe',
  'haben',
  'hier',
  'ihre',
  'ihrem',
  'ihren',
  'ihrer',
  'immer',
  'jeder',
  'jedes',
  'kann',
  'kein',
  'keine',
  'klare',
  'klar',
  'konkret',
  'mehr',
  'mindestens',
  'nicht',
  'noch',
  'oder',
  'ohne',
  'sich',
  'sind',
  'soll',
  'sowie',
  'statt',
  'über',
  'und',
  'unter',
  'vom',
  'von',
  'vor',
  'wann',
  'weil',
  'welche',
  'wenn',
  'werden',
  'wird',
  'wobei',
  'wurde',
  'zum',
  'zur',
  'zwei',
]);

function tokenizeMeaningful(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9äöüß\-/ ]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
}

export function evaluateWithLocalRubric(
  module: CurriculumModule,
  submission: string,
  fallbackNote?: string
): CoachEvaluation {
  const clean = submission.trim();
  const lower = clean.toLowerCase();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasStructure = /(\n\s*[-•*]|\n\s*\d+\.)/.test(clean) || clean.split('\n').length >= 3;
  const hasQuantification = /(\d+\s*%|\d+\s*€|\beur\b|\btage\b|\bwochen\b|\bmonat|\bmin\b|0[.,]\d+)/i.test(
    clean
  );

  const metCriteria: string[] = [];
  const openCriteria: string[] = [];

  for (const criterion of module.practiceTask.successCriteria) {
    const critTokens = tokenizeMeaningful(criterion);
    const hits = critTokens.filter((token) => {
      const stem = token.slice(0, Math.min(token.length, 6));
      return lower.includes(stem);
    });
    const ratio = critTokens.length > 0 ? hits.length / critTokens.length : 0;
    if ((hits.length >= 2 || ratio >= 0.34) && wordCount >= 18) {
      metCriteria.push(criterion);
    } else {
      openCriteria.push(criterion);
    }
  }

  const keywordHits = module.practiceTask.evaluationKeywords.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );

  const criteriaScore =
    (metCriteria.length / Math.max(1, module.practiceTask.successCriteria.length)) * 50;
  const keywordScore =
    (Math.min(keywordHits.length, 6) /
      Math.min(6, Math.max(1, module.practiceTask.evaluationKeywords.length))) *
    25;
  const lengthScore = Math.min(15, (wordCount / 85) * 15);
  const craftScore = (hasStructure ? 5 : 0) + (hasQuantification ? 5 : 0);

  let score = Math.round(criteriaScore + keywordScore + lengthScore + craftScore);
  if (wordCount < 15) score = Math.min(score, 28);
  score = Math.max(15, Math.min(96, score));

  const verdict: CoachEvaluation['verdict'] =
    score >= 78 ? 'Stark' : score >= 52 ? 'Solide Basis' : 'Ausbaufähig';

  const strengths: string[] = [];
  if (metCriteria.length > 0) {
    strengths.push(
      `${metCriteria.length} von ${module.practiceTask.successCriteria.length} Kernkriterien von ${module.id} sind bereits erkennbar adressiert.`
    );
  }
  if (keywordHits.length > 0) {
    strengths.push(`Passende Fachkonzepte genutzt: ${keywordHits.slice(0, 4).join(', ')}.`);
  }
  if (hasStructure) {
    strengths.push('Klare Gliederung mit nummerierten Punkten oder Absätzen für Stakeholder.');
  }
  if (hasQuantification) {
    strengths.push('Enthält konkrete Zahlen, Schwellenwerte oder Zeit-/Kostengrößen.');
  }
  if (strengths.length === 0) {
    strengths.push('Guter erster Ansatz — baue ihn jetzt anhand der Checkliste Schritt für Schritt aus.');
  }

  const gaps: string[] = [];
  if (wordCount < 45) {
    gaps.push(
      `Der Entwurf ist mit ${wordCount} Wörtern noch sehr knapp — für echte Management-Abnahme fehlen konkrete Begründungen.`
    );
  }
  if (!hasQuantification) {
    gaps.push(
      'Füge messbare Schwellenwerte, Volumen, Euro-Grenzen oder Prozent-Ziele hinzu, um die Entscheidung prüfbar zu machen.'
    );
  }
  if (openCriteria.length > 0) {
    gaps.push(`Folgende Kriterien sollten noch expliziter ausformuliert werden: ${openCriteria[0]}.`);
  }
  if (gaps.length === 0) {
    gaps.push('Prüfe noch gegen die Musterlösung, ob Randfälle und Eskalationspfade vollständig abgedeckt sind.');
  }

  const nextTip =
    openCriteria.length > 0
      ? `Ergänze als Nächstes einen konkreten Absatz zu: „${openCriteria[0]}“ — am besten mit einem klaren Beispiel oder Schwellenwert.`
      : 'Sehr runder Entwurf! Vergleiche deine Argumentation kurz mit der Musterlösung und hake die Success-Kriterien in Schritt 3 ehrlich ab.';

  const summary =
    verdict === 'Stark'
      ? `Starker Praxis-Entwurf für ${module.id}: Die wichtigsten Architektur- und Steuerungsaspekte sitzen sauber.`
      : verdict === 'Solide Basis'
        ? `Gute Grundlage für ${module.id} (${metCriteria.length}/${module.practiceTask.successCriteria.length} Kriterien getroffen). Mit ein bis zwei Schärfungen ist der Entwurf vorstandstauglich.`
        : `Erster Entwurf erkannt, aber wesentliche Erfolgskriterien für ${module.id} fehlen noch oder sind zu allgemein formuliert.`;

  return {
    score,
    verdict,
    summary,
    metCriteria,
    openCriteria,
    strengths,
    gaps,
    nextTip,
    provider: 'local-rubric',
    modelName: 'Local Rubric Coach v1',
    evaluatedAt: new Date().toISOString(),
    fallbackNote:
      fallbackNote ??
      'Lokaler Rubrik-Coach aktiv (kein externer LLM-API-Key gesetzt). Setze GEMINI_API_KEY, OPENAI_API_KEY oder ANTHROPIC_API_KEY für KI-Live-Feedback.',
  };
}

export async function evaluatePracticeSubmission(
  module: CurriculumModule,
  submission: string
): Promise<CoachEvaluation> {
  const configured = getConfiguredCoachProvider();
  if (configured.provider === 'local-rubric') {
    return evaluateWithLocalRubric(module, submission);
  }

  try {
    if (configured.provider === 'gemini') {
      return await callGemini(module, submission, configured.modelName);
    }
    if (configured.provider === 'openai') {
      return await callOpenAI(module, submission, configured.modelName);
    }
    if (configured.provider === 'anthropic') {
      return await callAnthropic(module, submission, configured.modelName);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unbekannter API-Fehler';
    const hint = formatProviderFailureHint(err);
    console.warn(`[coach] Externer Provider (${configured.provider}) fehlgeschlagen: ${message}`);
    return evaluateWithLocalRubric(
      module,
      submission,
      `Externer Provider (${configured.provider}) vorübergehend nicht erreichbar (${hint}) — lokaler Rubrik-Fallback genutzt.`
    );
  }

  return evaluateWithLocalRubric(module, submission);
}
