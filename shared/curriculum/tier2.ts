import type { CurriculumModule } from '../types.js';

export const TIER_2_MODULES: CurriculumModule[] = [
  {
    id: 'W1',
    tier: 2,
    tierLabel: 'Tier 2 · Workflow & Value',
    title: 'Use-Case-Discovery, Bottleneck-Analyse, Priorisierung & Build/Buy/Orchestrate',
    shortTitle: 'Discovery & Build/Buy',
    subtitle: 'Nicht „Wo können wir ChatGPT einsetzen?“, sondern: Wo steckt der echte Engpass — und kaufen, bauen oder orchestrieren wir?',
    durationMinutes: 24,
    prerequisites: ['F1', 'F3'],
    layout: { x: 340, y: 830 },
    labId: 'use-case-triage',
    labTitle: 'Entscheidungs-Spiel: Q1-Budget-Board (Build/Buy/Orchestrate/ML)',
    plainExplanation: [
      'Viele KI-Initiativen verpuffen als „Lösung auf der Suche nach einem Problem“: Teams sparen 3 Minuten beim E-Mail-Schreiben, während Kundenaufträge weiter drei Tage in der manuellen Prüfung liegen bleiben.',
      'Professionelle Use-Case-Discovery startet beim echten Geschäfts-Engpass (Bottleneck): Wo kostet ein Vorgang richtig Geld, blockiert Durchlaufzeit oder verursacht teure Fehler? Erst wenn Volumen, Ausgangslage (Baseline), Datenverfügbarkeit und Fehlerkosten klar sind, wird priorisiert.',
      'Danach folgt die strategische Architektur-Entscheidung Build, Buy oder Orchestrate: Standard-Produktivität (Meeting-Notizen, Office-Copilot) kauft man ein („Buy“). Kernprozesse über mehrere eigene Systeme verbindet man über fertige oder Open-Weight-Modelle im EU-/On-Prem-Hosting („Orchestrate“). Eigenes Basismodell-Training („Build“) lohnt sich fast nie — und für reine Zahlenprognosen oder Scoring auf Tabellendaten ist oft klassisches Machine Learning günstiger und präziser als jedes LLM.',
    ],
    analogy: {
      title: 'Autobahn-Engpass vs. schnellerer Scheibenwischer',
      description:
        'Wenn vor einer Mautstelle ein 5-Kilometer-Stau steht, hilft kein schnelleres Autoradio (nette Einzel-KI). Entweder man löst genau diese Mautstelle (echter Bottleneck), oder die Durchlaufzeit des Gesamtprozesses bewegt sich um keine Sekunde.',
    },
    keyTerms: ['baseline', 'klassisches-ml', 'open-weight', 'unit-economics', 'eu-ai-act', 'agent-swarm-vs-workflow', 'agentic-coding'],
    framework: {
      title: 'Die 4-Filter-Discovery-Matrix + Build/Buy/Orchestrate',
      summary: 'Nur Use Cases mit echtem Business-Hebel, prüfbaren Daten und passender Lieferstrategie bekommen Budget.',
      pillars: [
        {
          title: 'Filter 1: Echter Engpass & Volumen',
          description: 'Hohe Fallzahl (>500/Monat) oder hohe Vorgangskosten + spürbare Wartezeit für Kunden oder Fachbereiche.',
          pmTakeaway: 'Kleine Nischen-Wünsche ohne Volumen direkt zurückstellen.',
        },
        {
          title: 'Filter 2: Daten-, Tabellar- & Prozess-Reife',
          description: 'Liegen digitale Texte vor (LLM) oder strukturierte Zahlenhistorien für Prognosen/Scoring (klassisches ML / Predictive AI) — oder stehen Infos noch auf Papier?',
          pmTakeaway: 'Tabellen-Vorhersagen gehören ins klassische ML; Spracharbeit ans LLM.',
        },
        {
          title: 'Filter 3: Fehler-Asymmetrie & Risiko',
          description: 'Was kostet ein falscher Output? (Harmlos bei interner Zusammenfassung vs. kritisch bei Zahlungsfreigaben).',
          pmTakeaway: 'Starte Wave 1 mit hohem Hebel bei beherrschbarem Fehlerrisiko.',
        },
        {
          title: 'Entscheidung: Buy vs. Orchestrate (Cloud vs. Open-Weight) vs. Build',
          description: 'Buy = SaaS von der Stange; Orchestrate = API/Workflows über eigene Systeme (wahlweise Cloud-API mit EU/ZDR oder Open-Weight wie Mistral/Llama für volle Datenhoheit / Sovereign AI); Build = eigenes Basismodell.',
          pmTakeaway: '80 % Buy/Configure, 20 % gezielt Orchestrate — mit sauberer Cloud- vs. Open-Weight-Wahl.',
        },
      ],
    },
    workedExample: {
      title: 'Quartals-Backlog von 14 KI-Ideen auf 2 Pilotprojekte verdichten',
      context: 'Nach einem Management-Workshop liegen 14 Ideen aus Vertrieb, Einkauf, HR und Recht auf dem Tisch.',
      steps: [
        {
          stepNumber: 1,
          title: 'Ideen anhand von Bottleneck & Baseline sortieren',
          detail: 'Idee „Social-Media-Posts“ spart 2 h/Woche (geringer Hebel). Idee „Schadenserfassung“ bindet 18 FTE bei 4.500 Vorgängen/Monat.',
        },
        {
          stepNumber: 2,
          title: 'Daten-Readiness & Compliance prüfen',
          detail: '„Bewerber-Ranking“ fällt als EU-AI-Act-Hochrisiko aus Wave 1 heraus; „Technischer Support-Triage“ hat saubere Ticket-Historie.',
        },
        {
          stepNumber: 3,
          title: 'Build / Buy / Orchestrate je Sieger klären',
          detail: 'Interne Wissenssuche -> Buy (Enterprise-SaaS mit SSO/ACL). Schadenserfassung mit ERP-Anbindung -> Orchestrate (API + JSON-Pipeline).',
        },
        {
          stepNumber: 4,
          title: 'Verbindliche 6-Wochen-Hypothese',
          detail: 'Ziel: Triage-Zeit von 9 min auf < 2,5 min bei < 2 % Fehlzuordnung senken.',
        },
      ],
    },
    praxisScenario: {
      title: 'Team will „eigene KI programmieren“, obwohl Standard-Tool existiert',
      situation:
        'Eine motivierte IT-Abteilung plant 4 Monate Eigenentwicklung für Meeting-Protokolle und Dokumentensuche.',
      challenge:
        'Hohe Wartungskosten für ein Standardproblem ohne Wettbewerbsvorteil binden knappe Engineering-Kapazität.',
      solution:
        'Standard-Bedarf wird über ein geprüftes „Buy“-Produkt binnen 2 Wochen gelöst; das interne Team orchestriert stattdessen den verbindenden Rechnungs- und Angebotsprozess mit echtem Alleinstellungsmerkmal.',
    },
    antiPatterns: [
      {
        title: 'Use-Case-Zoo („100 bunte PoCs, 0 Produktion“)',
        symptom: 'Jede Abteilung bekommt ein kleines Spielzeugprojekt ohne Baseline, Sponsor und Produktionsbudget.',
        fix: 'Maximal 2–3 sauber finanzierte Leuchtturm-Workflows mit klarem Bottleneck je Quartal.',
      },
      {
        title: 'Eigenbau für Commodity-Funktionen',
        symptom: 'Entwickler bauen einen eigenen Chat-Wrapper mit PDF-Upload nach.',
        fix: 'Buy für Standard-Arbeitsplatzfunktionen, Orchestrate nur bei eigener Prozessintegration.',
      },
    ],
    drills: [
      {
        id: 'W1-D1',
        question: 'Drei Ideen konkurrieren um das nächste Q1-Budget. Welche gehört mit höchster Priorität in Wave 1?',
        options: [
          {
            id: 'a',
            label: 'Idee A: Automatisierte Triage & Antwortentwurf für 6.000 Standard-Kundenanfragen/Monat (digitale Texte vorhanden, Mensch prüft finale Antwort).',
            rationale: 'Volltreffer! Hohes Volumen, realer Engpass, vorhandene digitale Daten und sicheres Human-in-the-Loop-Netz.',
          },
          {
            id: 'b',
            label: 'Idee B: Vollautomatische Einstellungsempfehlung für Führungskräfte ohne menschliche Prüfung.',
            rationale: 'Hochriskant (EU AI Act Hochrisiko, Betriebsrat, hohe Fehlerkosten) — ungeeignet als schneller Wave-1-Pilot.',
          },
          {
            id: 'c',
            label: 'Idee C: Generierung von Geburtstagswünschen fürs Intranet.',
            rationale: 'Nettes Gimmick, löst aber keinen geschäftlichen Engpass.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Ideal für Wave 1: Hoher Durchsatz, digitale Daten, klarer Engpass, überschaubare Fehlerfolgen.',
      },
      {
        id: 'W1-D2',
        question: 'Wann ist die Strategie „Orchestrate“ (eigene Workflows über fertige LLM-APIs) gegenüber „Buy“ überlegen?',
        options: [
          {
            id: 'a',
            label: 'Für allgemeine Büro-E-Mails und Kalendernotizen.',
            rationale: 'Dafür ist „Buy“ (Standardsoftware) deutlich schneller und günstiger.',
          },
          {
            id: 'b',
            label: 'Wenn der Mehrwert in der tiefen Kopplung an eigene ERP-/CRM-Daten, Geschäftsregeln und unternehmensspezifische I/O-Kontrakte liegt.',
            rationale: 'Genau richtig! Differenzierende Kernprozesse lassen sich durch Orchestrierung sauber und maßgeschneidert automatisieren.',
          },
          {
            id: 'c',
            label: 'Immer dann, wenn man ein eigenes Basis-Sprachmodell von Grund auf neu trainieren möchte.',
            rationale: 'Das wäre „Build“ — für nahezu kein mittelständisches oder Enterprise-PM-Projekt wirtschaftlich.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Buy für Standard-Produktivität, Orchestrate für wertschöpfende Kernprozesse.',
      },
    ],
    practiceTask: {
      title: 'Priorisierungs-Memo & Build/Buy/Orchestrate-Entscheidung',
      scenario: 'Dir liegen 3 Anforderungen vor: (A) Meeting-Transkription für alle 400 Mitarbeitenden, (B) Vorsortierung & Daten-Extraktion aus 3.000 Bau-Schadensmeldungen/Monat direkt ins eigene ERP, (C) Ein eigenes deutsches Basis-LLM für interne Memos programmieren.',
      prompt:
        'Bewerte alle 3 Anforderungen anhand von Bottleneck, Risiko und Datenlage. Empfiehl für jede Option eindeutig Buy, Orchestrate oder Ablehnen/Zurückstellen und begründe kurz deine Wave-1-Priorität.',
      placeholder:
        'Bewertung Option A:\nBewertung Option B:\nBewertung Option C:\nWave-1-Entscheidung & Begründung:',
      successCriteria: [
        'Option A klar als „Buy“ (Standard-Tool, schnelle Adoption, wenig Eigenentwicklung) eingeordnet',
        'Option B klar als „Orchestrate“ und Top-Werttreiber (hohes Volumen, ERP-Integration, Engpass) begründet',
        'Option C begründet abgelehnt bzw. verworfen (kein Nutzen gegenüber fertigen Modellen, extreme Kosten)',
        'Konkrete Messgrößen / Baseline-Parameter für den Start genannt',
      ],
      sampleSolution:
        'Priorisierungs-Empfehlung:\n- A (Meeting-Transkription): BUY. Hohe Breite bei minimalem Entwicklungsaufwand. Bestehende Enterprise-Lösung mit DSGVO-/Betriebsratsprüfung einkaufen; keine Eigenentwicklung.\n- B (3.000 Bau-Schadensmeldungen -> ERP): ORCHESTRATE (Top-Priorität Wave 1). Reales Volumen-Bottleneck mit direktem ERP-Durchsatzhebel. LLM-Extraktion per JSON-Kontrakt + deterministische ERP-Validierung orchestrieren. Baseline vorab messen: Ist-Bearbeitungszeit/Fall und Fehlerquote.\n- C (Eigenes Basis-LLM): ABLEHNEN. Millionenaufwand ohne jeden geschäftlichen Vorteil gegenüber etablierten Foundation Models + RAG.',
      evaluationKeywords: ['buy', 'orchestrate', 'ablehnen', 'bottleneck', 'volumen', 'erp', 'baseline', 'standard'],
    },
  },
  {
    id: 'W3',
    tier: 2,
    tierLabel: 'Tier 2 · Workflow & Value',
    title: 'Evaluations-Design (Evals), Golden Datasets & asymmetrische Fehlerkosten',
    shortTitle: 'Evals & Golden Datasets',
    subtitle: 'Schluss mit „Vibe-Checking“ an drei Beispielen: Wie man KI-Qualität objektiv misst und teure Fehlerarten gezielt verhindert.',
    durationMinutes: 24,
    prerequisites: ['F1', 'F3'],
    layout: { x: 640, y: 830 },
    labId: 'eval-threshold-sim',
    labTitle: 'Live-Simulator: Asymmetrische Fehlerkosten & Schwellenwert',
    plainExplanation: [
      'In fast jedem ersten KI-Projekt passiert derselbe Fehler: Das Team tippt fünf nette Testfragen in den Chat, nickt zufrieden („Sieht gut aus!“) und gibt das System frei. Fachleute nennen das „Vibe-Checking“ — im Live-Betrieb folgt oft ein böses Erwachen.',
      'Professionelle KI-Steuerung nutzt Evals (systematische Evaluationen) auf Basis eines Golden Datasets: Das ist eine Sammlung von 40 bis 150 echten Fällen aus dem Alltag — inklusive schwieriger Randfälle — für die Fachleute genau festgelegt haben, was ein korrektes Ergebnis ist.',
      'Entscheidend dabei sind asymmetrische Fehlerkosten: Nicht jeder Fehler wiegt gleich schwer. Übersieht ein Vertrags-Tool eine teure Strafklausel (falsch negativ), kostet das vielleicht 50.000 €. Markiert es hingegen eine harmlose Klausel einmal zu viel zur Prüfung (falsch positiv), kostet das nur 2 Minuten Lesezeit. Bei größeren Testmengen prüft Code zuerst harte Fakten und Formate, bevor ein kalibrierter LLM-as-a-Judge die inhaltliche Qualität bewertet.',
    ],
    analogy: {
      title: 'Feuerwehr-Melder statt Münzwurf',
      description:
        'Ein Rauchmelder hat asymmetrische Fehlerkosten: Ein Fehlalarm (False Positive) nervt kurz beim Kochen; ein verpasster echter Brand (False Negative) ist katastrophal. Deshalb misst man nicht nur eine pauschale Trefferquote, sondern prüft gezielt beide Fehlerarten getrennt.',
    },
    keyTerms: ['evals', 'golden-dataset', 'pass-at-k-vs-pass-pow-k', 'llm-as-a-judge', 'halluzination', 'observability'],
    framework: {
      title: 'Der 4-Schritte-Eval-Zyklus für PMs',
      summary: 'Wie Fachbereich und Engineering Qualität gemeinsam messbar machen — ohne Code schreiben zu müssen.',
      pillars: [
        {
          title: '1. Golden Dataset aus echten Fällen bauen',
          description: '60 % häufige Standardfälle, 30 % knifflige Grenzfälle, 10 % bekannte Angriffs-/Fehlerfälle aus der Praxis.',
          pmTakeaway: 'Die besten Testfälle kommen vom Support- und Fachpersonal, nicht aus dem Labor.',
        },
        {
          title: '2. Fehlerkosten asymmetrisch gewichten',
          description: 'Vorab definieren: Ist ein vergessener Treffer schlimmer als ein falscher Alarm? Danach Schwellenwerte ausrichten.',
          pmTakeaway: '„90 % Accuracy“ ist wertlos ohne Blick auf die schlimmsten 10 %.',
        },
        {
          title: '3. Mehrstufig messen (Code-Checks + kalibrierter LLM-as-a-Judge)',
          description: 'Format- & Rechenchecks laufen zuerst deterministisch im Code; für Sprache nutzt ein LLM-as-a-Judge feste Rubriken und wird gegen Längen-, Positions- und Selbstbevorzugungs-Bias an Menschen-Urteilen geeicht.',
          pmTakeaway: 'LLM-Richter ersetzen keine echte Stichprobe, sondern skalieren geprüfte Maßstäbe.',
        },
        {
          title: '4. Release-Gate vor Produktivgang',
          description: 'Unter definierter Mindestquote (z. B. 0 Schema-Fehler, < 1 % kritische Halluzinationen) geht keine Änderung live.',
          pmTakeaway: 'Evals sind das Qualitäts-Gate des Product Owners.',
        },
      ],
    },
    workedExample: {
      title: 'Regression nach Modellwechsel per Eval rechtzeitig gestoppt',
      context: 'Um 40 % API-Kosten zu sparen, möchte Engineering ein kleineres Modell im Compliance-Prüfer aktivieren.',
      steps: [
        {
          stepNumber: 1,
          title: 'Golden Dataset (80 Verträge) durchlaufen lassen',
          detail: 'Das bestehende Modell und das neue günstige Modell werden automatisch auf exakt denselben 80 Verträgen getestet.',
        },
        {
          stepNumber: 2,
          title: 'Gesamt-Score wirkt zunächst verlockend',
          detail: 'Das günstige Modell erreicht 91 % vs. 93 % Gesamtgenauigkeit — scheinbar fast gleich gut.',
        },
        {
          stepNumber: 3,
          title: 'Asymmetrische Analyse enttarnt Gefahr',
          detail: 'Bei kritischen Haftungsobergrenzen übersah das kleine Modell 6 von 20 Fällen (30 % False Negative!).',
        },
        {
          stepNumber: 4,
          title: 'Kluge Entscheidung per Routing',
          detail: 'Das kleine Modell übernimmt nur das Vorsortieren, für kritische Haftungsprüfungen bleibt das starke Modell aktiv.',
        },
      ],
    },
    praxisScenario: {
      title: '„Der Prompt gestern war besser!“ — Endlosdiskussionen beenden',
      situation:
        'Nach zwei Wochen Feedback aus dem Team verändert jemand ein paar Zeilen im System-Prompt. Drei alte Fälle werden besser, aber vier bisher sichere Fälle brechen heimlich weg.',
      challenge:
        'Ohne festes Testset merkt man Regressionen erst durch wütende Kunden-E-Mails.',
      solution:
        'Jeder gemeldete Live-Fehler wandert sofort als neuer Testfall ins Golden Dataset (Regression Test). Kein Prompt-Update geht mehr ohne grünen Eval-Lauf online.',
    },
    antiPatterns: [
      {
        title: 'Nur Mittelwerte betrachten („92 % passt schon“)',
        symptom: 'Man feiert 92 % Trefferquote und übersieht, dass genau die 8 % Fehler teure Haftungs- oder Compliance-Risiken sind.',
        fix: 'Fehlertypen nach Risiko gewichten und kritische Kategorien separat auswerten.',
      },
      {
        title: 'Mit synthetischen Wunsch-Daten testen',
        symptom: 'Entwickler denken sich 10 saubere Beispiel-E-Mails selbst aus.',
        fix: 'Echte, unordentliche Historienfälle mit Tippfehlern, Anhängen und Widersprüchen ins Golden Dataset aufnehmen.',
      },
    ],
    drills: [
      {
        id: 'W3-D1',
        question: 'Ein KI-System prüft Versicherungsanträge auf mögliche Betrugs-Indizien zur menschlichen Nachprüfung. Welche Fehlerart wiegt asymmetrisch deutlich schwerer?',
        options: [
          {
            id: 'a',
            label: 'Falsch positiv: Ein sauberer Antrag wird fälschlich zur 3-minütigen Prüfung markiert.',
            rationale: 'Das verursacht nur geringen Prüfaufwand — ein beherrschbarer Fehlalarm.',
          },
          {
            id: 'b',
            label: 'Falsch negativ: Ein tatsächlicher Betrugsfall wird übersehen und automatisch ausgezahlt.',
            rationale: 'Genau richtig! Ein übersehener Betrugsfall verursacht sofort direkten finanziellen Schaden — darauf muss die Eval-Schwelle optimiert werden.',
          },
          {
            id: 'c',
            label: 'Beide Fehlerkosten sind bei jeder KI immer exakt gleich.',
            rationale: 'Falsch. Im Geschäftskontext sind Fehlerkosten fast immer stark asymmetrisch.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Immer definieren, welcher Fehler teuer ist — und genau diese Quote mit Evals maximieren/schützen.',
      },
      {
        id: 'W3-D2',
        question: 'Was macht ein belastbares „Golden Dataset“ im Unternehmen aus?',
        options: [
          {
            id: 'a',
            label: 'Von einem Prompt generierte Beispielsätze ohne Fachprüfung.',
            rationale: 'Kreislauf-Problem: KI bewertet KI-Fantasie ohne Bezug zur Realität.',
          },
          {
            id: 'b',
            label: 'Eine repräsentative Sammlung echter Praxisfälle inkl. Randfällen, für die Fachexperten eindeutige Soll-Ergebnisse abgenommen haben.',
            rationale: 'Richtig! Nur fachlich abgenommene Realdaten geben dir ein objektives Release-Kriterium.',
          },
          {
            id: 'c',
            label: 'Eine einmalige Messung beim Kick-off, danach wird sie gelöscht.',
            rationale: 'Falsch — das Golden Dataset wächst kontinuierlich und prüft vor jedem Update.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Ein gepflegtes Golden Dataset ist deine Lebensversicherung bei jedem Prompt- oder Modellwechsel.',
      },
    ],
    practiceTask: {
      title: 'Eval-Design & Fehlerkosten-Matrix für einen Support- oder Compliance-Bot',
      scenario: 'Dein Unternehmen führt einen KI-Assistenten ein, der eingehende Lieferanten-Zertifikate (ISO, Brandschutz, DSGVO-AVV) auf Gültigkeit und fehlende Unterschriften prüft.',
      prompt:
        'Entwirf das Eval-Konzept: Wie baust du das erste Golden Dataset (Umfang & Fallarten), wie bewertest du die asymmetrischen Fehlerkosten (False Positive vs. False Negative) und welche 2 Release-Gates müssen vor Go-Live erfüllt sein?',
      placeholder:
        '1. Golden Dataset (Zusammensetzung):\n2. Asymmetrische Fehlerkosten:\n3. Konkrete Release-Gates:',
      successCriteria: [
        'Sinnvolle Größe und Mischung des Golden Datasets (Standard-, Rand- und Fehlerfälle aus der Praxis)',
        'Klare Unterscheidung von False Negative (ungültiges Zertifikat durchgewunken = hohes Risiko) vs. False Positive',
        'Mindestens 2 messbare Release-Gates mit konkreten Zahlen/Schwellenwerten',
        'Einbindung des Fachbereichs bei der Abnahme der Soll-Lösungen',
      ],
      sampleSolution:
        'Eval-Konzept „Zertifikatsprüfung“:\n1. Golden Dataset (60 reale Dokumente, vom Einkauf & Legal abgenommen): 30 gültige Standard-Zertifikate, 15 abgelaufene/unsignierte Dokumente, 10 unleserliche Scans/Fremdsprachen, 5 manipulierte oder falsche Dokumenttypen.\n2. Asymmetrische Fehlerkosten: Ein False Negative (abgelaufenes oder fehlendes Zertifikat als „gültig“ markiert) verursacht akute Haftungs- und Audit-Risiken — extrem teuer. Ein False Positive (gültiges Dokument zur menschlichen Nachprüfung markiert) kostet nur ~2 Minuten Prüfzeit.\n3. Release-Gates vor Go-Live: (a) 0 % akzeptierte False Negatives bei abgelaufenen Daten oder fehlender Signatur auf dem Testset (100 % Erkennung bzw. sichere Eskalation); (b) False-Positive-Quote < 10 % und 100 % valides JSON-Schema.',
      evaluationKeywords: ['golden dataset', 'standard', 'randfall', 'false negative', 'false positive', 'haftung', 'gate', 'schwelle', 'fachbereich'],
    },
  },
  {
    id: 'W2',
    tier: 2,
    tierLabel: 'Tier 2 · Workflow & Value',
    title: 'Human-AI-Workflow-Design (HITL, HOTL, Eskalation & Schutz vor Automation Bias)',
    shortTitle: 'Human-AI-Workflows',
    subtitle: 'Wie Mensch und KI optimal zusammenspielen, ohne dass Mitarbeitende zu gelangweilten „Durchwink-Robotern“ werden.',
    durationMinutes: 22,
    prerequisites: ['F2', 'W1', 'W3'],
    layout: { x: 200, y: 995 },
    labId: 'automation-bias-game',
    labTitle: 'Challenge: Spot the Hallucination (Automation-Bias-Test)',
    plainExplanation: [
      'Viele glauben, der beste KI-Prozess schalte den Menschen komplett aus. In der Praxis sind die erfolgreichsten Systeme aber klug gestaltete Mensch-KI-Teams — nur mit klar geregelten Eingriffspunkten.',
      'Man unterscheidet zwei Betriebsarten: Bei Human-in-the-Loop (HITL) bereitet die KI vor, darf aber erst handeln, wenn eine Person ausdrücklich freigibt (z. B. Kundenantwort senden oder Vertrag buchen). Bei Human-on-the-Loop (HOTL) erledigt der Workflow Routinefälle automatisch, während Menschen Ausnahmen, Eskalationen und Stichproben überwachen.',
      'Die größte psychologische Falle dabei heißt Automation Bias: Wenn eine KI 19-mal überzeugend recht hat, klicken Prüfende beim 20. Mal ohne genaues Hinsehen auf „Genehmigen“ — und lassen genau den einen teuren Fehler passieren. Gutes UI-Design baut deshalb Quellenlinks, Hervorhebungen und gezielte Kontrollfragen ein.',
    ],
    analogy: {
      title: 'Zwei-Schlüssel-Freigabe vs. wachsamer Autopilot',
      description:
        'HITL ist die Checkliste vor dem Start: Erst wenn Kapitän und Co-Pilot bestätigen, rollt das Flugzeug. HOTL ist der Autopilot im Reiseflug mit klarem Alarmton, sobald Seitenwind oder Instrumente von der Norm abweichen.',
    },
    keyTerms: ['hitl-hotl', 'automation-bias', 'handoff', 'evals'],
    framework: {
      title: 'Human-AI-Design gegen Durchwink-Müdigkeit',
      summary: 'Menschliche Kontrolle wirkt nur dann, wenn Aufmerksamkeit gezielt auf Unsicherheiten gelenkt wird.',
      pillars: [
        {
          title: '1. Eskalations-Trigger scharf definieren',
          description: 'Nicht alles manuell prüfen! Eskaliere bei geringer Konfidenz, hohen Beträgen (>X €), Neukunden oder widersprüchlichen Quellen.',
          pmTakeaway: 'Wer 100 % prüfen muss, gewinnt weder Zeit noch Konzentration.',
        },
        {
          title: '2. Sichtbare Belege statt nackter Empfehlung',
          description: 'Zeige dem Prüfer neben dem KI-Vorschlag immer Originalzitat, Betrag und Auslöser nebeneinander.',
          pmTakeaway: 'Ohne sichtbaren Beleg wird Prüfung zum Ratespiel.',
        },
        {
          title: '3. Automation Bias aktiv brechen',
          description: 'Keine vorausgewählten „Ja, passt alles“-Buttons bei kritischen Freigaben; rot markierte Unsicherheiten und gelegentliche echte Kontrollprüfungen.',
          pmTakeaway: 'Reibung an genau den riskanten Stellen ist ein Sicherheitsfeature.',
        },
        {
          title: '4. Klare Haftungs- & Rollenverantwortung',
          description: 'Festlegen, wer im Eskalationsfall binnen welcher SLA übernimmt und wie das Feedback zurück ins Eval-Set fließt.',
          pmTakeaway: 'Jede korrigierte KI-Antwort verbessert die nächste Version.',
        },
      ],
    },
    workedExample: {
      title: 'Freigabe-Oberfläche für Kredit- & Vertragsprüfung neu gestalten',
      context: 'Sachbearbeitende winkten im alten Tool 98 % aller KI-Vorschläge in unter 4 Sekunden durch — 3 schwerwiegende Fehlfreigaben blieben unbemerkt.',
      steps: [
        {
          stepNumber: 1,
          title: 'Klickzeiten messen & Problem erkennen',
          detail: '4 Sekunden Lesezeit für eine zweiseitige Prüfung beweist klassischen Automation Bias.',
        },
        {
          stepNumber: 2,
          title: 'Risk-Based Triage auf HOTL umstellen',
          detail: 'Kleinbeträge (< 1.000 €) mit voller Übereinstimmung laufen per HOTL in der Stichprobe; Menschen prüfen nur noch 25 % gezielte Risikofälle.',
        },
        {
          stepNumber: 3,
          title: 'Side-by-Side-Belegansicht bauen',
          detail: 'Links die Original-Passage gelb markiert, rechts der KI-Vorschlag — mit Pflichtauswahl des Prüfgrundes bei Ausnahmen.',
        },
        {
          stepNumber: 4,
          title: 'Messbarer Qualitätssprung',
          detail: 'Prüfende haben mehr Zeit für echte Problemfälle; entdeckte Fehlerquote steigt von 15 % auf 94 %.',
        },
      ],
    },
    praxisScenario: {
      title: 'Rechtsabteilung klagt: „Die KI macht uns nicht schneller, nur gestresster“',
      situation:
        'Jede KI-Vertragsprüfung liefert lange unstrukturierte Warnungen; Anwältinnen müssen trotzdem das ganze 40-Seiten-PDF von vorn lesen, um zu prüfen, ob die KI etwas vergessen hat.',
      challenge:
        'Eine „Fast-Richtig“-KI ohne klare Quellen-Anker zwingt Expertinnen zu doppelter Arbeit.',
      solution:
        'Umstellung auf strukturierte Checklisten mit direktem Sprunglink auf die betroffene Klausel und transparenter Angabe „Nicht geprüft / Unklar“ statt falscher Vollständigkeit.',
    },
    antiPatterns: [
      {
        title: 'Schein-HITL („Alibi-Mensch“)',
        symptom: 'Eine Person muss täglich 200 komplexe KI-Entscheidungen abnicken und trägt formal die Haftung ohne echte Prüfzeit.',
        fix: 'Entweder echte Prüfzeit mit Belegen und reduzierter Last schaffen oder Routine risikoarm per HOTL automatisieren.',
      },
      {
        title: 'Grüner Ein-Klick-Approve für Hochrisiko',
        symptom: 'Der „Alles übernehmen“-Button leuchtet prominent ohne Hinweis auf fehlende Pflichtdaten.',
        fix: 'Unsichere Felder aktiv hervorheben und vor Bestätigung bestätigen lassen.',
      },
    ],
    drills: [
      {
        id: 'W2-D1',
        question: 'Welches Designmerkmal schützt in einer HITL-Freigabeoberfläche am wirksamsten vor Automation Bias?',
        options: [
          {
            id: 'a',
            label: 'Ein einziger großer „Alles sofort genehmigen“-Button mit vorausgefüllten Häkchen.',
            rationale: 'Fördert genau das blinde Durchwinken, das wir verhindern wollen.',
          },
          {
            id: 'b',
            label: 'Nebeneinanderstellung von KI-Vorschlag und exaktem Quellen-Ausschnitt, Hervorhebung unsicherer Felder und bewusste Bestätigung bei Risikokriterien.',
            rationale: 'Genau richtig! Transparenz und gezielte Reibung aktivieren die Aufmerksamkeit genau dort, wo sie gebraucht wird.',
          },
          {
            id: 'c',
            label: 'Eine tägliche Rundmail „Bitte aufmerksam prüfen!“. ',
            rationale: 'Appelle verpuffen binnen Tagen — nur Workflow- und UI-Design ändern Verhalten nachhaltig.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Gegen Automation Bias helfen Beleg-Transparenz und gezielte Reibung im Interface, keine Appelle.',
      },
      {
        id: 'W2-D2',
        question: 'Wann wechselst du von HITL (Freigabe vor jeder Aktion) zu HOTL (Überwachung + Ausnahmebehandlung)?',
        options: [
          {
            id: 'a',
            label: 'Bei stabilen Routinevorgängen mit geringen Fehlerfolgen, nachdem Evals hohe Güte bewiesen haben — während hohe Risiken weiter HITL bleiben.',
            rationale: 'Richtig! Risiko-abgestufte Mischung schont menschliche Aufmerksamkeit für die wirklich kritischen Fälle.',
          },
          {
            id: 'b',
            label: 'Sofort am ersten Tag für alle Millionenbeträge, damit man Personal einspart.',
            rationale: 'Unverantwortlich ohne verifizierte Eval-Daten und Risikoabwägung.',
          },
          {
            id: 'c',
            label: 'Gar nicht — HOTL bedeutet, dass es überhaupt keine Überwachung gibt.',
            rationale: 'Missverständnis: Human-on-the-Loop umfasst aktive Dashboards, Alerts und Stichproben.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'HITL für kritische oder unklare Entscheidungen, HOTL für belegte Routine mit aktivem Monitoring.',
      },
    ],
    practiceTask: {
      title: 'HITL/HOTL-Eskalationskonzept inkl. Automation-Bias-Schutz',
      scenario: 'Im Kundenservice werden monatlich 4.000 Erstattungs- und Kulanzanträge zwischen 15 € und 2.500 € bearbeitet.',
      prompt:
        'Entwirf ein 2-stufiges Human-AI-Betriebsmodell: Welche Fälle laufen über HOTL, welche zwingend über HITL, welche 3 Eskalations-Trigger gelten und wie schützt die Prüfoberfläche konkret vor Automation Bias?',
      placeholder:
        'HOTL-Pfad (Routine):\nHITL-Pfad (Freigabe):\nEskalations-Trigger:\nUI-Schutz gegen Automation Bias:',
      successCriteria: [
        'Saubere Trennung zwischen HOTL (kleine/klare Routinefälle mit Stichprobe) und HITL (höhere Beträge/Risiko)',
        'Mindestens 3 klare, messbare Eskalations-Trigger (z. B. Betragsgrenze, geringe Konfidenz, Sonderfall/Wiederholung)',
        'Mindestens 2 konkrete UX-/Prozessmaßnahmen gegen Automation Bias (z. B. Beleg-Ansicht, fehlende Vor-Freigabe, Checkmark)',
        'Feedback-Rückkanal in Evals / Stichprobenprüfung berücksichtigt',
      ],
      sampleSolution:
        'Human-AI-Betriebsmodell „Kulanz & Erstattung“:\n1. HOTL-Pfad: Standardfälle unter 100 € mit eindeutiger Rechnungszuordnung und vollständigen Pflichtdaten werden automatisch gebucht; 5 % Stichproben laufen täglich ins Qualitäts-Dashboard.\n2. HITL-Pfad: Alle Fälle ab 100 € oder unklarer Datenlage bleiben als Entwurf stehen und benötigen eine bewusste Sachbearbeiter-Freigabe.\n3. Eskalations-Trigger: (a) Betrag >= 100 €; (b) Mehrfacherstattung desselben Kunden in 30 Tagen; (c) Abweichende Bankverbindung oder emotionale/rechtliche Eskalationsbegriffe („Anwalt“, „Betrug“).\n4. Schutz gegen Automation Bias: Keine vorausgefüllten Freigabe-Häkchen; Original-Nachricht und Bestellhistorie stehen direkt neben dem KI-Vorschlag; weicht der Vorschlag von der Standard-Matrix ab, erscheint ein verpflichtendes Begründungsfeld. Korrekturen speisen direkt das monatliche Eval-Update.',
      evaluationKeywords: ['hotl', 'hitl', 'betrag', 'trigger', 'eskalation', 'stichprobe', 'automation bias', 'beleg', 'quelle'],
    },
  },
];
