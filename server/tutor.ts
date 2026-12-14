import type {
  CoachProvider,
  CurriculumModule,
  SocraticMessage,
  SocraticStatus,
  SocraticTurnResponse,
} from '../shared/types.js';
import { getConfiguredCoachProvider } from './coach.js';

export const MAX_SOCRATIC_ROUNDS = 8;

interface RawSocraticJson {
  reply?: unknown;
  status?: unknown;
  coveredConcepts?: unknown;
  openGaps?: unknown;
  masterySummary?: unknown;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 140))
    .slice(0, 6);
}

function extractJsonObject(text: string): RawSocraticJson {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as RawSocraticJson;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as RawSocraticJson;
    }
    throw new Error('Ungültiges JSON in Socratic-Tutor-Antwort');
  }
}

export function sanitizeSocraticHistory(messages: SocraticMessage[]): SocraticMessage[] {
  return messages
    .slice(-16)
    .map((m) => ({
      role: (m.role === 'tutor' ? 'tutor' : 'user') as 'tutor' | 'user',
      content: typeof m.content === 'string' ? m.content.trim().slice(0, 1800) : '',
    }))
    .filter((m) => m.content.length > 0);
}

function buildSocraticSystemPrompt(params: {
  module: CurriculumModule;
  round: number;
  userTurns: number;
  practiceDraft?: string;
}): string {
  const { module, round, userTurns, practiceDraft } = params;

  const pillarsText = module.framework.pillars
    .map((p, i) => `${i + 1}. ${p.title}: ${p.description} (PM-Takeaway: ${p.pmTakeaway})`)
    .join('\n');

  const antiPatternsText = module.antiPatterns
    .map((a, i) => `${i + 1}. ${a.title} — Symptom: ${a.symptom} | Lösung: ${a.fix}`)
    .join('\n');

  const criteriaText = module.practiceTask.successCriteria
    .map((c, i) => `${i + 1}. ${c}`)
    .join('\n');

  const draftSnippet =
    typeof practiceDraft === 'string' && practiceDraft.trim().length >= 20
      ? `\nPraxis-Entwurf der lernenden Person (optional gezielt auf Lücken oder Annahmen abklopfen):\n"""\n${practiceDraft.trim().slice(0, 2500)}\n"""\n`
      : '';

  return `Du bist ein strenger, aber wertschätzender Sokratischer Mastery-Prüfer (Maieutik-Prinzip nach Jane Street's Socratic Tutor) für Digital Project Manager & Transformation Manager im DACH-Raum.

Aktuelles Modul: ${module.id} — ${module.title}
Kurzbeschreibung: ${module.subtitle}
Kerninhalte:
${module.plainExplanation.join('\n')}

Entscheidungs-Framework (${module.framework.title}):
${pillarsText}

Praxis-Szenario (${module.praxisScenario.title}):
Situation: ${module.praxisScenario.situation}
Herausforderung: ${module.praxisScenario.challenge}
Ziel-Lösung: ${module.praxisScenario.solution}

Typische Anti-Patterns:
${antiPatternsText}

Success-Kriterien:
${criteriaText}${draftSnippet}

STRIKTE REGELN FÜR DEINE ANTWORT:
1. NIEMALS Vorlesungen halten oder die Musterlösung vorwegnehmen! Lehre durch gezielte Fragen, sodass die Person selbst herleiten, abgrenzen und entscheiden muss.
2. GENAU EINE scharfe Frage pro Zug (solange status = "in_progress"). Reagiere zuerst höchstens in 1-2 knappen Sätzen auf die vorherige Antwort (bestätige Treffendes kurz oder benenne die Lücke präzise) und stelle dann genau EINE fokussierte Frage.
3. Bei falschen, vagen oder ausweichenden Antworten: Löse NICHT auf! Stelle stattdessen eine engere Gegenfrage oder ein realistisches PM-/Enterprise-Gegenbeispiel (z. B. aus Anti-Patterns/Szenario), an dem der Widerspruch sichtbar wird. Erst nach 2-3 erfolglosen Versuchen zum selben Punkt gibst du eine knappe 2-Satz-Klärung plus sofort eine neue Transfer-Frage.
4. Prüfungsabdeckung: Bevor du "passed" gibst, müssen mindestens 3 eigenständige Kernkonzepte geprüft sein: (a) Kernprinzip / Abgrenzung, (b) realistisches Fehler-/Anti-Pattern-Szenario, (c) konkrete Leitplanke, Metrik oder Trade-off-Entscheidung.
5. Rundensteuerung:
   - Aktuelle Runde: ${round} von ${MAX_SOCRATIC_ROUNDS} (bisherige Nutzer-Antworten: ${userTurns}).
   - Solange bisherige Nutzer-Antworten < 3 sind, MUSS status zwingend "in_progress" sein.
   - Falls bisherige Nutzer-Antworten >= ${MAX_SOCRATIC_ROUNDS}, MUSST du das Gespräch jetzt abschließen (status = "passed" oder "needs_review") — stelle KEINE neue Frage mehr, sondern gib ein klares Abschlussfazit in "masterySummary" und "reply".
   - Falls ab Runde 4 (userTurns >= 3) bereits alle wichtigen Konzepte sicher bewiesen sind, schließe direkt mit "passed" ab.

Antworte AUSSCHLIESSLICH mit einem gültigen JSON-Objekt exakt in diesem Schema:
{
  "reply": "<Deutsche Antwort: max. 1-2 Sätze Diagnose + genau 1 scharfe Frage (bzw. 2-3 Sätze Abschlussurteil falls status != in_progress)>",
  "status": "in_progress" | "passed" | "needs_review",
  "coveredConcepts": ["<kurz: sicher erklärter Punkt>", ...],
  "openGaps": ["<kurz: noch nicht abgeprüfter oder offener Punkt>", ...],
  "masterySummary": "<nur wenn status != in_progress: 2 prägnante Sätze Gesamteinschätzung + konkreter Lerntipp>"
}`;
}

function normalizeTurnResponse(
  raw: RawSocraticJson,
  ctx: {
    round: number;
    userTurns: number;
    provider: CoachProvider;
    modelName: string;
    module: CurriculumModule;
    fallbackNote?: string;
  }
): SocraticTurnResponse {
  const coveredConcepts = toStringArray(raw.coveredConcepts);
  const openGaps = toStringArray(raw.openGaps);

  let status: SocraticStatus = 'in_progress';
  if (raw.status === 'passed' || raw.status === 'needs_review' || raw.status === 'in_progress') {
    status = raw.status;
  }

  // Enforce guardrails in code (never pass before 3 user answers; force verdict at max rounds)
  if (ctx.userTurns < 3) {
    status = 'in_progress';
  } else if (ctx.userTurns >= MAX_SOCRATIC_ROUNDS && status === 'in_progress') {
    status = coveredConcepts.length >= 2 && openGaps.length <= 1 ? 'passed' : 'needs_review';
  }

  const reply =
    typeof raw.reply === 'string' && raw.reply.trim().length > 0
      ? raw.reply.trim()
      : status === 'in_progress'
        ? `Worin liegt für dich im Alltag bei ${ctx.module.shortTitle} das größte Risiko, wenn man ohne klare Leitplanken startet?`
        : status === 'passed'
          ? `Starker Abschluss für ${ctx.module.id}! Du hast die Kernprinzipien und Praxisgrenzen sicher durchdrungen.`
          : `Gute Ansätze in ${ctx.module.id} — einzelne Punkte rund um Risiko-Abgrenzung und konkrete Leitplanken solltest du noch einmal festigen.`;

  let masterySummary: string | undefined;
  if (status !== 'in_progress') {
    masterySummary =
      typeof raw.masterySummary === 'string' && raw.masterySummary.trim().length > 0
        ? raw.masterySummary.trim()
        : status === 'passed'
          ? `Mastery-Check für ${ctx.module.id} bestanden: Du kannst Prinzipien, Praxis-Szenarien und Schutzmaßnahmen eigenständig herleiten.`
          : `Vertiefung empfohlen: Prüfe noch einmal die offenen Punkte (${openGaps.join(', ') || 'Abgrenzung & Leitplanken'}) im Lernstudio.`;
  }

  return {
    reply,
    status,
    round: ctx.round,
    maxRounds: MAX_SOCRATIC_ROUNDS,
    coveredConcepts,
    openGaps,
    masterySummary,
    provider: ctx.provider,
    modelName: ctx.modelName,
    fallbackNote: ctx.fallbackNote,
  };
}

function buildAlternatingDialogue(
  history: SocraticMessage[],
  assistantRole: 'model' | 'assistant'
): Array<{ role: 'user' | 'model' | 'assistant'; content: string }> {
  if (history.length === 0) {
    return [
      {
        role: 'user',
        content:
          'Bitte starte Runde 1 des Sokratischen Mastery-Checks zu diesem Modul mit genau einer konkreten Einstiegsfrage aus der Praxis.',
      },
    ];
  }

  const mapped: Array<{ role: 'user' | 'model' | 'assistant'; content: string }> = [];

  if (history[0].role === 'tutor') {
    mapped.push({
      role: 'user',
      content: 'Bitte starte Runde 1 des Sokratischen Mastery-Checks.',
    });
  }

  for (const msg of history) {
    const mappedRole = msg.role === 'tutor' ? assistantRole : 'user';
    const prev = mapped[mapped.length - 1];
    if (prev && prev.role === mappedRole) {
      prev.content = `${prev.content}\n\n${msg.content}`;
    } else {
      mapped.push({ role: mappedRole, content: msg.content });
    }
  }

  const last = mapped[mapped.length - 1];
  if (!last || last.role !== 'user') {
    mapped.push({
      role: 'user',
      content: 'Bitte fahre mit dem nächsten Sokratischen Prüfschritt fort.',
    });
  }

  return mapped;
}

async function callGeminiSocratic(params: {
  module: CurriculumModule;
  history: SocraticMessage[];
  round: number;
  userTurns: number;
  practiceDraft?: string;
  modelName: string;
}): Promise<SocraticTurnResponse> {
  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const system = buildSocraticSystemPrompt(params);
  const contents = buildAlternatingDialogue(params.history, 'model').map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: {
        temperature: 0.35,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errSnippet = (await res.text().catch(() => '')).slice(0, 200);
    throw new Error(`Gemini HTTP ${res.status}${errSnippet ? `: ${errSnippet}` : ''}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return normalizeTurnResponse(extractJsonObject(text), {
    round: params.round,
    userTurns: params.userTurns,
    provider: 'gemini',
    modelName: params.modelName,
    module: params.module,
  });
}

async function callOpenAISocratic(params: {
  module: CurriculumModule;
  history: SocraticMessage[];
  round: number;
  userTurns: number;
  practiceDraft?: string;
  modelName: string;
}): Promise<SocraticTurnResponse> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const system = buildSocraticSystemPrompt(params);
  const mappedHistory = buildAlternatingDialogue(params.history, 'assistant').map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({
      model: params.modelName,
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, ...mappedHistory],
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
  return normalizeTurnResponse(extractJsonObject(text), {
    round: params.round,
    userTurns: params.userTurns,
    provider: 'openai',
    modelName: params.modelName,
    module: params.module,
  });
}

async function callAnthropicSocratic(params: {
  module: CurriculumModule;
  history: SocraticMessage[];
  round: number;
  userTurns: number;
  practiceDraft?: string;
  modelName: string;
}): Promise<SocraticTurnResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY!.trim();
  const system = buildSocraticSystemPrompt(params);
  const messages = buildAlternatingDialogue(params.history, 'assistant').map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({
      model: params.modelName,
      max_tokens: 900,
      temperature: 0.35,
      system,
      messages,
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
  return normalizeTurnResponse(extractJsonObject(text), {
    round: params.round,
    userTurns: params.userTurns,
    provider: 'anthropic',
    modelName: params.modelName,
    module: params.module,
  });
}

function runLocalSocraticFallback(params: {
  module: CurriculumModule;
  history: SocraticMessage[];
  round: number;
  userTurns: number;
  fallbackNote?: string;
}): SocraticTurnResponse {
  const { module, history, round, userTurns } = params;
  const note =
    params.fallbackNote ??
    'Lokaler Sokratik-Tutor aktiv (kein externer LLM-API-Key gesetzt). Mit GEMINI_API_KEY, OPENAI_API_KEY oder ANTHROPIC_API_KEY reagiert der Tutor frei auf jedes Detail deiner Antworten.';

  const userMessages = history.filter((m) => m.role === 'user');
  const lastUser = userMessages[userMessages.length - 1]?.content ?? '';
  const allUserText = userMessages.map((m) => m.content.toLowerCase()).join(' ');

  const concepts = [
    module.framework.pillars[0]?.title ?? 'Kernprinzip',
    module.praxisScenario.title,
    module.antiPatterns[0]?.title ?? 'Risiko-Leitplanke',
    module.practiceTask.successCriteria[0] ?? 'Praxistransfer',
  ];

  const substantiveAnswers = userMessages.filter(
    (m) =>
      m.content.trim().length >= 30 &&
      !/^(weiß nicht|keine ahnung|tipp|hilfe|gib mir bitte einen kleinen denkanstoß)/i.test(
        m.content.trim()
      )
  ).length;

  const keywordMatches = module.practiceTask.evaluationKeywords.filter((kw) =>
    allUserText.includes(kw.toLowerCase())
  ).length;

  const coveredCount = Math.min(concepts.length, Math.max(substantiveAnswers, Math.min(keywordMatches, 3)));
  const coveredConcepts = concepts.slice(0, coveredCount);
  const openGaps = concepts.slice(coveredCount);

  if (userTurns === 0) {
    return {
      reply: `Starten wir den Mastery-Check zu ${module.id} (${module.shortTitle}) mit einem realen Fall: „${module.praxisScenario.title}“. ${module.praxisScenario.situation} Welche konkrete Gefahr siehst du hier zuerst, bevor ein System live geht?`,
      status: 'in_progress',
      round,
      maxRounds: MAX_SOCRATIC_ROUNDS,
      coveredConcepts: [],
      openGaps: concepts.slice(0, 3),
      provider: 'local-rubric',
      modelName: 'Local Socratic Tutor v1',
      fallbackNote: note,
    };
  }

  const wantsHint =
    lastUser.trim().length < 28 ||
    /(weiß nicht|keine ahnung|denkanstoß|tipp|hilfe|unklar|wie meinst)/i.test(lastUser);
  const wantsCounterExample = /(gegenbeispiel|fieses beispiel|stresstest)/i.test(lastUser);

  if (userTurns >= MAX_SOCRATIC_ROUNDS || (userTurns >= 3 && substantiveAnswers >= 3 && !wantsHint && !wantsCounterExample)) {
    const passed = substantiveAnswers >= 3 && (keywordMatches >= 2 || substantiveAnswers >= 4);
    const finalStatus: SocraticStatus = passed ? 'passed' : 'needs_review';
    const summary = passed
      ? `Du hast ${module.id} in ${userTurns} Runden souverän verteidigt — sowohl das Kernprinzip als auch die praktischen Leitplanken gegen „${module.antiPatterns[0]?.title ?? 'typische Fehler'}“ sitzen.`
      : `Guter Einstieg in ${module.id}, allerdings blieben bei der Abgrenzung und konkreten Schutzmechanismen noch Lücken. Geh kurz durch das Framework „${module.framework.title}“ und starte danach gern eine frische Runde.`;

    return {
      reply: summary,
      status: finalStatus,
      round,
      maxRounds: MAX_SOCRATIC_ROUNDS,
      coveredConcepts: passed ? concepts.slice(0, 3) : coveredConcepts,
      openGaps: passed ? [] : openGaps.length > 0 ? openGaps : [module.framework.pillars[1]?.title ?? 'Praxistransfer'],
      masterySummary: summary,
      provider: 'local-rubric',
      modelName: 'Local Socratic Tutor v1',
      fallbackNote: note,
    };
  }

  if (wantsHint) {
    const targetPillar = module.framework.pillars[Math.min(userTurns, module.framework.pillars.length - 1)];
    return {
      reply: `Kleiner Denkanstoß über das Alltagsbild „${module.analogy.title}“: Denk an das Prinzip „${targetPillar?.title ?? module.framework.title}“ (${targetPillar?.pmTakeaway ?? ''}). Wie würdest du das jetzt auf unser Szenario übertragen?`,
      status: 'in_progress',
      round,
      maxRounds: MAX_SOCRATIC_ROUNDS,
      coveredConcepts,
      openGaps: openGaps.length > 0 ? openGaps : concepts.slice(-1),
      provider: 'local-rubric',
      modelName: 'Local Socratic Tutor v1',
      fallbackNote: note,
    };
  }

  if (wantsCounterExample || userTurns === 1) {
    const anti = module.antiPatterns[0];
    return {
      reply: `Guter Punkt. Jetzt ein Stresstest aus der Praxis — Anti-Pattern „${anti?.title ?? 'Blindflug'}“: ${anti?.symptom ?? module.praxisScenario.challenge} Welche harte, technisch oder organisatorisch erzwungene Regel würde diesen Fehler im Betrieb zuverlässig stoppen?`,
      status: 'in_progress',
      round,
      maxRounds: MAX_SOCRATIC_ROUNDS,
      coveredConcepts,
      openGaps: openGaps.length > 0 ? openGaps : concepts.slice(-2),
      provider: 'local-rubric',
      modelName: 'Local Socratic Tutor v1',
      fallbackNote: note,
    };
  }

  const nextPillar = module.framework.pillars[Math.min(userTurns, module.framework.pillars.length - 1)];
  const criterion = module.practiceTask.successCriteria[Math.min(userTurns, module.practiceTask.successCriteria.length - 1)];
  return {
    reply: `Nachvollziehbar hergeleitet! Gehen wir eine Ebene tiefer auf „${nextPillar?.title ?? module.framework.title}“: Angenommen, der Fachbereich drängt auf schnellen Rollout — wie weist du im Projekt konkret nach, dass „${criterion ?? 'Qualität und Kontrolle'}“ wirklich greift?`,
    status: 'in_progress',
    round,
    maxRounds: MAX_SOCRATIC_ROUNDS,
    coveredConcepts,
    openGaps: openGaps.length > 0 ? openGaps : [nextPillar?.title ?? 'Abschluss-Transfer'],
    provider: 'local-rubric',
    modelName: 'Local Socratic Tutor v1',
    fallbackNote: note,
  };
}

export async function runSocraticTutorTurn(params: {
  module: CurriculumModule;
  messages: SocraticMessage[];
  practiceDraft?: string;
}): Promise<SocraticTurnResponse> {
  const history = sanitizeSocraticHistory(params.messages);
  const userTurns = history.filter((m) => m.role === 'user').length;
  const round = Math.min(MAX_SOCRATIC_ROUNDS, userTurns + 1);
  const configured = getConfiguredCoachProvider();

  if (configured.provider === 'local-rubric') {
    return runLocalSocraticFallback({
      module: params.module,
      history,
      round,
      userTurns,
    });
  }

  try {
    if (configured.provider === 'gemini') {
      return await callGeminiSocratic({
        module: params.module,
        history,
        round,
        userTurns,
        practiceDraft: params.practiceDraft,
        modelName: configured.modelName,
      });
    }
    if (configured.provider === 'openai') {
      return await callOpenAISocratic({
        module: params.module,
        history,
        round,
        userTurns,
        practiceDraft: params.practiceDraft,
        modelName: configured.modelName,
      });
    }
    if (configured.provider === 'anthropic') {
      return await callAnthropicSocratic({
        module: params.module,
        history,
        round,
        userTurns,
        practiceDraft: params.practiceDraft,
        modelName: configured.modelName,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unbekannter API-Fehler';
    console.warn(`[tutor] Externer Provider (${configured.provider}) fehlgeschlagen: ${message}`);
    return runLocalSocraticFallback({
      module: params.module,
      history,
      round,
      userTurns,
      fallbackNote: `Externer Provider (${configured.provider}) vorübergehend nicht erreichbar — lokaler Sokratik-Fallback genutzt.`,
    });
  }

  return runLocalSocraticFallback({
    module: params.module,
    history,
    round,
    userTurns,
  });
}
