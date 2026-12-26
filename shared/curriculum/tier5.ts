import type { CurriculumModule } from '../types.js';

export const TIER_5_MODULES: CurriculumModule[] = [
  {
    id: 'T1',
    tier: 5,
    tierLabel: 'Tier 5 · Transformation',
    title: 'AI Change Management, psychologische Sicherheit, Peer-Champions & Adoption',
    shortTitle: 'AI Change Management',
    subtitle: 'Warum 70 % der KI-Transformation scheitern, wenn Technik glänzt, aber Menschen Angst vor Kontrollverlust oder Abbau haben.',
    durationMinutes: 24,
    prerequisites: ['W2', 'G1'],
    layout: { x: 470, y: 1835 },
    labId: 'adoption-change-sim',
    labTitle: 'Live-Simulator: 90-Tage-Rollout & Adoptions-Hebel',
    plainExplanation: [
      'Das technisch beste Agenten-System verstaubt ungenutzt, wenn Sachbearbeitende es heimlich umgehen oder aus Angst vor Stellenabbau sabotieren. In der KI-Transformation geht es tief um Identität, Status („Bin ich bald ersetzbar?“) und Fehlertoleranz.',
      'Deshalb ist psychologische Sicherheit kein weiches Wohlfühl-Thema, sondern eine harte Voraussetzung für Qualitätsverbesserung: Nur wenn Mitarbeitende offen sagen dürfen „Hier hat die KI Unsinn vorgeschlagen — und so würde mir das Tool wirklich helfen“, landen echte Praxis-Fehler im Golden Dataset.',
      'Erfolgreiche Rollouts ersetzen anonyme Top-down-Rundmails durch ein Peer-Champion-Netzwerk: Respektierte Kolleginnen direkt aus den Teams testen früh mit, zeigen 15-Minuten-Alltagskniffe auf Augenhöhe und treiben echte Adoption statt bloßer Lizenzverteilung.',
    ],
    analogy: {
      title: 'Fahrschule mit geschütztem Übungsplatz statt Schlüssel-Wurf',
      description:
        'Du wirfst niemandem einfach den Schlüssel eines neuen Elektro-LKWs über den Zaun und erwartest Begeisterung. Mit geschützten Übungsfahrten, erfahrenen Fahr-Kollegen als Mentoren und klarer Zukunfts-Perspektive entsteht Vertrauen.',
    },
    keyTerms: ['automation-bias', 'shadow-ai', 'hitl-hotl', 'hub-and-spoke-coe'],
    framework: {
      title: 'Die 4 Hebel für nachhaltige AI Adoption',
      summary: 'Von gekauften Lizenzen zu echter wöchentlicher Wertschöpfung im Team.',
      pillars: [
        {
          title: '1. „Wofür genau?“-Narrative & Zukunfts-Deal',
          description: 'Ehrliche Kommunikation zu Rollenentwicklung und Entlastung von Routinearbeit statt leerer „Niemandem passiert was“-Parolen.',
          pmTakeaway: 'Führungskräfte müssen vorleben: Zeitgewinn fließt zuerst in Qualität und Qualifizierung.',
        },
        {
          title: '2. Psychologische Sicherheit & „Safe Sandboxes“',
          description: 'Geschützte Lernräume und explizite Belohnung für gemeldete KI-Fehler („Bug Bounty für Halluzinationen“).',
          pmTakeaway: 'Wer Fehlerverstecken bestraft, züchtet Automation Bias.',
        },
        {
          title: '3. Peer-Champions je Abteilung (1 pro 15–20 Personen)',
          description: 'Praxisnahe Kümmerer mit 10–15 % geschützter Zeit, die wöchentliche 20-Minuten-Sprechstunden anbieten.',
          pmTakeaway: 'Kollegen glauben Kollegen fünfmal schneller als einer zentralen Projektleitung.',
        },
        {
          title: '4. Adoption-Metriken statt Login-Show',
          description: 'Messe wöchentlich wiederkehrende Nutzung am Kernprozess und qualitative Entlastung, nicht nur einmalige Workshop-Teilnahmen.',
          pmTakeaway: 'Nach 30/60/90 Tagen Adoption messen und Hürden abbauen.',
        },
      ],
    },
    workedExample: {
      title: 'Adoption im Kundenservice von 19 % auf 76 % drehen',
      context: 'Nach einem kühlen IT-Launch nutzen nach 4 Wochen nur 19 % des Service-Teams den neuen Antwort-Assistenten.',
      steps: [
        {
          stepNumber: 1,
          title: 'Zuhör-Interviews statt Druck',
          detail: 'Kurze Gespräche enthüllen: „Die Vorschläge klingen zu steif, und wer die KI nutzt, bekommt sofort höhere Tagesquoten aufgedrückt.“',
        },
        {
          stepNumber: 2,
          title: 'Team-Autonomie & Tonfall anpassen',
          detail: 'Drei angesehene Team-Mitglieder (Peer-Champions) überarbeiten die System-Prompt-Beispiele in echter Team-Sprache.',
        },
        {
          stepNumber: 3,
          title: 'Unfairness-Bremse lösen',
          detail: 'Bereichsleitung sagt klar zu: Einsparungen im Quartal 1 gehen in Rückstand-Abbau und schwierige Beratungsfälle.',
        },
        {
          stepNumber: 4,
          title: 'Ergebnis nach 6 Wochen',
          detail: 'Wöchentliche aktive Nutzung steigt auf 76 %; über 45 wertvolle Randfälle werden vom Team gemeldet.',
        },
      ],
    },
    praxisScenario: {
      title: 'Erfahrene Sachbearbeitende blockieren neuen KI-Workflow still',
      situation:
        'Eine Gruppe langjähriger Spezialisten hält das neue Tool für „Spielerei für Berufsanfänger“ und arbeitet heimlich weiter in alten Excel-Listen.',
      challenge:
        'Offene Konfrontation erzeugt Widerstand; ihre Expertise ist aber für das Golden Dataset unverzichtbar.',
      solution:
        'Genau diese Senioren als Qualitäts-Reviewers und Co-Designer einladen („Ohne euer Erfahrungswissen erkennt das Tool die Sonderfälle nicht“) — Status-Erhalt durch Expertenrolle.',
    },
    antiPatterns: [
      {
        title: '„Tool freigeschaltet = Transformation erledigt“',
        symptom: 'Eine Rundmail mit Login-Link wird verschickt, nach 60 Tagen liegt die Nutzung bei 11 %.',
        fix: 'Rollout immer mit Champions, Team-Workflows und 30/60/90-Tage-Begleitung planen.',
      },
      {
        title: 'Nutzungserfolg sofort mit Personalabbau verknüpfen',
        symptom: 'Schon im Pilot-Kick-off verkündet man Ziel-Einsparungen an Köpfen.',
        fix: 'Vertrauen und Lernbereitschaft sofort verspielt — Fokus auf Durchsatz, Qualität, Fehlerabbau und Umschulung.',
      },
    ],
    drills: [
      {
        id: 'T1-D1',
        question: 'Warum stockt die Nutzung eines technisch guten KI-Tools nach dem Start meist am stärksten?',
        options: [
          {
            id: 'a',
            label: 'Wegen fehlender psychologischer Sicherheit, unklarer Auswirkung auf die eigene Rolle und fehlender Integration in den echten Team-Alltag.',
            rationale: 'Richtig! Adoption ist primär ein Change- und Workflow-Thema, kein reines Software-Problem.',
          },
          {
            id: 'b',
            label: 'Weil Menschen grundsätzlich nicht lernen wollen.',
            rationale: 'Falsch — Menschen lernen gern, sobald Nutzen klar und Sicherheit gegeben ist.',
          },
          {
            id: 'c',
            label: 'Weil die Schriftart im Dashboard nicht modern genug war.',
            rationale: 'Unwesentlich im Vergleich zu Vertrauen und Prozess-Passung.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Technik ohne Change-Design erzeugt stille Verweigerung.',
      },
      {
        id: 'T1-D2',
        question: 'Welche Hauptaufgabe haben „Peer-Champions“ im KI-Rollout?',
        options: [
          {
            id: 'a',
            label: 'Sie kontrollieren heimlich, wer das Tool zu wenig nutzt, und melden es der Leitung.',
            rationale: 'Katastrophal für Vertrauen und psychologische Sicherheit!',
          },
          {
            id: 'b',
            label: 'Sie unterstützen Kolleginnen auf Augenhöhe mit echten Arbeitsbeispielen und tragen Praxis-Hürden zurück ins Projektteam.',
            rationale: 'Volltreffer! Sie sind Brücke zwischen Fachalltag und Produktteam.',
          },
          {
            id: 'c',
            label: 'Sie programmieren nachts neue Datenbanken.',
            rationale: 'Champions sind Fachtalente aus den Abteilungen, keine Infrastruktur-Admins.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Peer-Champions brauchen geschützte Zeit und eine klare Brücke zwischen Team und Produktentwicklung.',
      },
    ],
    practiceTask: {
      title: 'Change- & Champion-Plan für einen abteilungsweiten Rollout',
      scenario: 'Ein 180-köpfiger Vertriebsinnendienst erhält einen neuen KI-Angebots- und Ticket-Assistenten. Erste Stimmen im Team befürchten Leistungsdruck und Mehrarbeit durch Fehlerkontrolle.',
      prompt:
        'Entwirf einen konkreten 4-Wochen-Change-Plan: (1) Leitbotschaft der Führung für psychologische Sicherheit, (2) Aufbau und Mandat des Peer-Champion-Netzes, (3) konkreter Feedback-Mechanismus und (4) Adoptions-KPIs.',
      placeholder:
        '1. Führungsbotschaft & Sicherheit:\n2. Peer-Champions (Auswahl & Zeitbudget):\n3. Feedback- & Fehlerkultur:\n4. Adoption-KPIs nach 30/60 Tagen:',
      successCriteria: [
        'Klare, glaubwürdige Botschaft zu Rollenentwicklung & Entlastung (keine Angst-Kultur)',
        'Konkretes Peer-Champion-Modell (Quote, Aufgaben, geschützte Zeit)',
        'Niedrigschwelliger Feedback-Kanal für Fehler und Verbesserungswünsche',
        'Sinnvolle Adoptions-KPIs jenseits reiner Login-Zahlen (z. B. wöchentliche Prozessnutzung & Zufriedenheit)',
      ],
      sampleSolution:
        'Change-Plan „Vertriebsinnendienst (180 MA)“:\n1. Psychologische Sicherheit: Transparentes Townhall der Leitung — Ziel ist Entlastung bei Routine-Recherchen und schnellere Angebotszeiten, nicht Stellenabbau oder Einzelüberwachung. Fehler im Tool gelten als wertvolles Lernsignal.\n2. Peer-Champions: 10 angesehene Kolleginnen aus den Regionalteams (~1:18) erhalten 3 Std/Woche geschützte Projektzeit, testen 2 Wochen vorab und leiten danach 20-minütige Team-Sprechstunden auf Augenhöhe.\n3. Feedback-Schleife: Ein „Verbesserung melden“-Button direkt neben jedem Entwurf sammelt falsche Vorschläge; jede Woche wird sichtbar kommuniziert, was behoben wurde.\n4. Adoption-KPIs: >65 % wöchentlich aktive Nutzung am Angebotsprozess nach 60 Tagen, Team-Vertrauensscore >= 4/5 und messbar geringere Rückfragen.',
      evaluationKeywords: ['sicherheit', 'champion', 'zeit', 'feedback', 'adoption', 'vertrauen', 'entlastung', 'sprechstunde'],
    },
  },
  {
    id: 'T2',
    tier: 5,
    tierLabel: 'Tier 5 · Transformation',
    title: 'AI Operating Model, Hub-and-Spoke Center of Excellence & 3-Stufen-Enablement',
    shortTitle: 'Operating Model & CoE',
    subtitle: 'Wie man KI aus dem Einzelprojekt-Status in ein dauerhaftes, skalierendes Betriebsmodell überführt.',
    durationMinutes: 25,
    prerequisites: ['G1', 'G2', 'T1', 'A4'],
    layout: { x: 520, y: 2000 },
    labId: 'coe-allocator',
    labTitle: 'Interaktiver Sortierer: Hub-and-Spoke CoE Rollen-Check',
    plainExplanation: [
      'Nach zwei erfolgreichen Pilotprojekten taucht in fast jedem Unternehmen die nächste Hürde auf: Jede Abteilung will plötzlich eigene KI-Tools bauen oder einkaufen. Zentralisiert man alles in einem einzigen Elfenbeinturm-Team, entsteht ein monatelanger Flaschenhals. Lässt man alle völlig frei laufen, entstehen Wildwuchs, Sicherheitslücken und zehnfache Kosten.',
      'Die bewährte Antwort heißt Hub-and-Spoke Center of Excellence (CoE): Ein schlanker zentraler Hub liefert gemeinsame Bausteine — sichere Modell-Gateways, MCP-Konnektoren, Eval-Infrastruktur, Governance-Templates und FinOps. Die dezentralen Spokes in den Fachbereichen kennen die echten Geschäftsprozesse und treiben Use Cases eigenverantwortlich.',
      'Flankiert wird dieses Betriebsmodell von einem 3-Stufen-Enablement: Stufe 1 „Breite AI Literacy“ für alle Mitarbeitenden, Stufe 2 „Workflow- & Prompt-/Eval-Practitioner“ für Power-User und PMs, Stufe 3 „Deep Builders & Governance“ für Architekten und Legal/Security. Damit erfüllt das Programm gleichzeitig die seit Februar 2025 verbindliche KI-Kompetenzpflicht nach Artikel 4 des EU AI Act.',
    ],
    analogy: {
      title: 'Flughafen-Infrastruktur & spezialisierte Airlines',
      description:
        'Der Hub betreibt Landebahn, Sicherheitskontrolle, Tower und Tankstellen (Plattform, Security, Standards). Die Spokes sind die Fach-Teams, die ihre eigenen Routen fliegen — schnell, nah am Kunden, aber immer auf sicherer gemeinsamer Infrastruktur.',
    },
    keyTerms: ['hub-and-spoke-coe', 'llm-gateway', 'agentic-coding', 'ai-literacy', 'eu-ai-act', 'unit-economics', 'mcp'],
    framework: {
      title: 'Aufgabenteilung im Hub-and-Spoke-CoE + 3-Stufen-Enablement',
      summary: 'Klare Rollen zwischen Zentral-Plattform und Fachbereich verhindern sowohl Bottlenecks als auch Chaos.',
      pillars: [
        {
          title: 'Zentraler Hub („Enablement & Guardrails“)',
          description: 'Betreibt Enterprise-LLM-Gateway, MCP-Standards, Eval-Suite, DSGVO/AI-Act-Blueprints und FinOps-Budgetsteuerung.',
          pmTakeaway: 'Der Hub ist Dienstleister und Leitplanken-Bauer, kein Verhinderer.',
        },
        {
          title: 'Dezentrale Spokes („Fachwert & Prozess-Ownership“)',
          description: 'Product Owner und Champions im Fachbereich entdecken Bottlenecks, liefern Golden Datasets und verantworten Business-KPIs.',
          pmTakeaway: 'Geschäftsnutzen lässt sich niemals an eine zentrale IT delegieren.',
        },
        {
          title: 'Gemeinsame Intake- & Scaling-Gates',
          description: 'Schlankes 1-Seiten-Intake-Formular prüft Werthebel, Datenlage und Risiko in 48 Stunden statt in 6-Wochen-Gremien.',
          pmTakeaway: 'Standardisierte Fast-Tracks für risikoarme Fälle beschleunigen massiv.',
        },
        {
          title: '3-Stufen-Enablement & Art. 4 EU AI Act (AI Literacy)',
          description: 'Stufe 1: Alle (Pflichtschulung zu Chancen, Grenzen, Sicherheit); Stufe 2: PMs & Champions (Dekomposition, Evals, Workflow); Stufe 3: Tech/Gov.',
          pmTakeaway: 'Rollenbezogenes Enablement liefert Business-Adoption und rechtlichen Kompetenznachweis in einem.',
        },
      ],
    },
    workedExample: {
      title: 'Mittelständisches Unternehmen (2.500 MA) baut CoE in 6 Monaten auf',
      context: 'Nach drei erfolgreichen Einzelprojekten drohen 18 unkoordinierte Tool-Anfragen pro Quartal.',
      steps: [
        {
          stepNumber: 1,
          title: 'Hub-Kernteam (3,5 FTE) aufsetzen',
          detail: '1 Lead-Architekt/Platform, 1 Governance-/AI-PM, 1 Eval-/Data-Engineer, 0,5 FinOps/Enablement.',
        },
        {
          stepNumber: 2,
          title: 'Spokes in 5 Kernbereichen benennen',
          detail: 'Vertrieb, Operations, Finance, HR und Service stellen je 1 Business-Lead mit 20 % dedizierter Zeit.',
        },
        {
          stepNumber: 3,
          title: 'Wiederverwendbares Starter-Kit bereitstellen',
          detail: 'Geprüfte API-Gateways, 1-Seiten-Governance-Canvas und Eval-Vorlagen verkürzen Projekt-Startzeiten von 8 auf 2 Wochen.',
        },
        {
          stepNumber: 4,
          title: '3-Stufen-Enablement ausrollen',
          detail: '2.000 MA absolvieren 45-Min-Basismodul, 140 PMs/Champions durchlaufen Practitioner-Track, 25 Tech/Legal-Leads den Deep-Dive.',
        },
      ],
    },
    praxisScenario: {
      title: 'Zentrales CoE wird zum verhassten Nadelöhr',
      situation:
        'Ein neu gegründetes 8-köpfiges KI-Team besteht darauf, jeden noch so kleinen Prompt oder Fachbereichs-Workflow selbst zu genehmigen und umzusetzen — Wartezeit 7 Monate.',
      challenge:
        'Fachbereiche verlieren die Lust oder fallen zurück in Shadow AI.',
      solution:
        'Mandat umbauen: Der Hub baut Self-Service-Plattform, freigegebene MCP-Konnektoren und schlanke Checklisten; Spoke-Teams dürfen risikoarme Workflows selbst bauen, solange zentrale Guardrails und Evals grün sind.',
    },
    antiPatterns: [
      {
        title: 'Elfenbeinturm-CoE (alles selbst bauen)',
        symptom: 'Das CoE sammelt alle Ideen ein und entwickelt Monate an den Fachbereichen vorbei.',
        fix: 'Hub liefert Plattform & Coaching; Spokes halten Ownership am Business-Prozess.',
      },
      {
        title: 'Ungeführte Dezentralisierung („Wild West“)',
        symptom: 'Fünf Abteilungen schließen fünf getrennte Verträge mit denselben LLM-Anbietern ab — ohne einheitliche Sicherheit.',
        fix: 'Gemeinsames Gateway, FinOps und einheitliche Governance-Mindeststandards.',
      },
    ],
    drills: [
      {
        id: 'T2-D1',
        question: 'Welche Aufgabe gehört typischerweise in den zentralen Hub statt in die einzelnen Fachbereichs-Spokes?',
        options: [
          {
            id: 'a',
            label: 'Die fachliche Definition, welche Kundenbeschwerde heute Vorrang hat.',
            rationale: 'Fachlogik und Prozess-Ownership gehören klar in die Spokes.',
          },
          {
            id: 'b',
            label: 'Bereitstellung des DSGVO-konformen LLM-Gateways, gemeinsamer MCP-Konnektoren, Observability und Governance-Blueprints.',
            rationale: 'Genau richtig! Infrastruktur, Sicherheit und Standards werden einmal zentral gebaut und überall wiederverwendet.',
          },
          {
            id: 'c',
            label: 'Das Führen des operativen Tagesgeschäfts im Vertrieb.',
            rationale: 'Aufgabe des Fachbereichs.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Hub = gemeinsame Schienen, Security, Eval-Tooling; Spokes = Geschäftswert und Prozessführung.',
      },
      {
        id: 'T2-D2',
        question: 'Wie unterscheidet sich Stufe 2 („Practitioner / PM & Champions“) im 3-Stufen-Enablement sinnvoll von Stufe 1 („Alle Mitarbeitenden“)?',
        options: [
          {
            id: 'a',
            label: 'Stufe 2 lernt gezielt Prozess-Dekomposition, Evals, Fehlerketten (pⁿ) und Human-AI-Workflow-Design statt nur Basis-Prompting.',
            rationale: 'Richtig! PMs und Champions brauchen Entscheidungs- und Designkompetenz für echte Workflows.',
          },
          {
            id: 'b',
            label: 'Stufe 2 schaut dasselbe Einführungsvideo noch dreimal an.',
            rationale: 'Nicht zielgruppengerecht.',
          },
          {
            id: 'c',
            label: 'In Stufe 2 müssen alle lernen, eigene neuronale Netze in Python zu trainieren.',
            rationale: 'Unnötig und am Bedarf von PMs und Fachspezialisten vorbei.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Enablement muss sich an realer Entscheidungsrolle orientieren: Basis-Kompetenz vs. Workflow-Design vs. Architektur.',
      },
    ],
    practiceTask: {
      title: 'Operating-Model-Skizze (Hub-and-Spoke + Enablement)',
      scenario: 'Ein Unternehmen mit 1.400 Mitarbeitenden (Vertrieb, Produktion, Einkauf, Service, IT) will nach 2 erfolgreichen Pilotprojekten dauerhaft skalieren.',
      prompt:
        'Skizziere das Ziel-Operating-Model: (1) je 3 Aufgaben für Hub und Spokes, (2) einen schnellen Intake-/Freigabe-Prozess ohne Bürokratie-Stau und (3) die Inhalte der 3 Enablement-Stufen.',
      placeholder:
        '1. Verantwortlichkeiten Hub vs. Spokes:\n2. Schlanker Intake-Prozess:\n3. 3-Stufen-Enablement:',
      successCriteria: [
        'Saubere Rollentrennung zwischen zentralem Hub (Plattform/Governance/Eval) und Spokes (Fachprozess/ROI)',
        'Fast-Track- oder klarer Intake-Prozess mit kurzen Durchlaufzeiten',
        'Alle 3 Enablement-Stufen (Basis, Practitioner/PM, Tech/Governance) sinnvoll zugeschnitten',
        'Berücksichtigung von Kostenkontrolle (FinOps) und Wiederverwendung',
      ],
      sampleSolution:
        'AI Operating Model (1.400 MA):\n1. Hub (Plattform & Standards): (a) Sicheres LLM- & MCP-Gateway inkl. FinOps-Monitoring; (b) Vorlagen für EU AI Act/DSGVO/Betriebsrat; (c) Eval-Tooling und Coaching. Spokes (Fachbereiche): (a) Bottleneck-Discovery & Baseline; (b) Kuratierung echter Golden Datasets & Fach-Evals; (c) Rollout mit Peer-Champions & ROI-Tracking.\n2. Schlanker Intake: 1-seitiger Value- & Risk-Steckbrief. Risikoarme Buy-/Workflow-Fälle erhalten binnen 5 Werktagen Fast-Track-Freigabe; Hochrisiko-Fälle laufen ins 2-wöchentliche Governance-Board.\n3. 3-Stufen-Enablement: Stufe 1 (alle 1.400 MA): 45 Min Sicherheit, Shadow-AI-Regeln, Alltagshilfen; Stufe 2 (ca. 120 PMs & Champions): Dekomposition, pⁿ, Evals, HITL/HOTL, Business Case; Stufe 3 (ca. 20 Tech/Legal): MCP, Guardrails, Observability, AI Act Compliance.',
      evaluationKeywords: ['hub', 'spoke', 'coe', 'plattform', 'intake', 'fast-track', 'enablement', 'stufe', 'finops'],
    },
  },
  {
    id: 'T3',
    tier: 5,
    tierLabel: 'Tier 5 · Transformation',
    title: 'End-to-End 90-Tage Executive Transformation Capstone & 70/20/10-Portfolio',
    shortTitle: '90-Tage Capstone',
    subtitle: 'Alle Stränge zusammenführen: Portfolio steuern (70/20/10), 90-Tage-Roadmap verhandeln und vor dem Vorstand verteidigen.',
    durationMinutes: 30,
    prerequisites: ['A4', 'T2', 'G2'],
    layout: { x: 340, y: 2170 },
    labId: 'capstone-portfolio-sim',
    labTitle: 'Vorstands-Simulator: 70/20/10-Portfolio & 90-Tage-Board-Check',
    plainExplanation: [
      'Im Abschlussmodul verbindest du Technikverständnis, Architektur, Wirtschaftlichkeit, Governance und Change Management zu einem geschlossenen Führungsplan. Vorstände brauchen keine endlosen Tool-Listen, sondern ein ausgewogenes Portfolio und eine realistische 90-Tage-Umsetzung mit klaren Stop-Go-Gates.',
      'Bewährt hat sich das 70/20/10-Portfolio: 70 % der Mittel fließen in sichere, schnell wirksame Kern-Automatisierungen und Buy-Enablement mit kurzem Payback; 20 % erweitern zentrale Wertschöpfungsprozesse durch orchestrierte Workflows und Enterprise-RAG; 10 % testen kontrolliert neue Agenten-Fähigkeiten als Lernwette mit engem Budgetdeckel.',
      'Eine starke 90-Tage-Roadmap folgt klaren Wellen: Tage 1–30 schaffen Governance-Klarheit, Baseline, sicheren Basis-Zugang und Golden Datasets; Tage 31–60 liefern den ersten produktiven Leuchtturm mit HITL und Observability; Tage 61–90 belegen echte ROI-Zahlen, schärfen Evals und starten die Skalierung übers CoE.',
    ],
    analogy: {
      title: 'Ausgewogenes Investment-Portfolio mit klaren Quartals-Meilensteinen',
      description:
        'Kein seriöser Finanzvorstand setzt 100 % auf spekulative Hochrisiko-Wetten. 70 % solide Ertragsbringer, 20 % gezieltes Wachstum, 10 % kontrollierte Zukunftswetten — gemessen an harten Quartalszielen.',
    },
    keyTerms: ['hub-and-spoke-coe', 'baseline', 'evals', 'defense-in-depth', 'zpd', 'fire-spaced-repetition'],
    framework: {
      title: 'Das Executive Capstone Framework (70/20/10 + 30/60/90)',
      summary: 'So präsentierst du einen glaubwürdigen Transformationsplan auf Vorstands-Niveau.',
      pillars: [
        {
          title: 'Portfolio 70 % — Core & Quick Wins',
          description: 'Standard-Produktivität (Buy), erste abgesicherte Wissens-Assistenten (RAG + ACL) und einfache Triage-Workflows mit Payback < 6 Monate.',
          pmTakeaway: 'Finanziert Vertrauen und Glaubwürdigkeit für die ganze Organisation.',
        },
        {
          title: 'Portfolio 20 % — Differenzierende Workflows',
          description: 'Tiefer orchestrierte Kernprozesse (Angebot, Schaden, Supply Chain) mit I/O-Kontrakten, MCP, HITL/HOTL und harten Evals.',
          pmTakeaway: 'Hier entsteht echter Wettbewerbsvorteil am Engpass.',
        },
        {
          title: 'Portfolio 10 % — Kontrollierte Agenten-Wetten',
          description: 'Explorative Multi-Agent- oder autonome Loops in eng begrenzten Sandboxes mit Circuit Breaker und Lernhypothese.',
          pmTakeaway: 'Innovationskraft zeigen, ohne Kernbetrieb oder Reputation zu riskieren.',
        },
        {
          title: '30 / 60 / 90-Tage-Taktung mit Gates',
          description: 'Tag 30: Governance + Baseline + Shadow-AI-Paved-Road; Tag 60: Pilot live + Evals + Champions; Tag 90: CFO-Review + CoE-Skalierung.',
          pmTakeaway: 'Jeder 30-Tage-Block endet mit messbarem Beweis statt bloßer Aktivität.',
        },
      ],
    },
    workedExample: {
      title: 'Vorstands-Blueprint für ein B2B-Industrieunternehmen',
      context: 'Budget 250.000 € für 90 Tage + Jahresbetrieb, Ziel: messbare Entlastung in Service & Angebotserstellung bei voller DSGVO/BR-Compliance.',
      steps: [
        {
          stepNumber: 1,
          title: 'Tage 1–30: Fundament & Vertrauen',
          detail: 'Rahmenvereinbarung mit Betriebsrat + DSGVO, Enterprise-AI-Portal (70 %-Core), Baseline-Messung im Service, Golden Dataset (75 Tickets) und Wahl von 8 Peer-Champions.',
        },
        {
          stepNumber: 2,
          title: 'Tage 31–60: Leuchtturm-Workflow live',
          detail: 'Orchestrierte Support-Triage + Wissens-RAG (20 %-Wachstum) startet im HITL-Modus mit Observability, Circuit Breaker und Eval-Gate > 95 % Schema-Treue.',
        },
        {
          stepNumber: 3,
          title: 'Tage 61–90: Wertbeleg & CoE-Rollout',
          detail: 'Tag-60/90-CFO-Abgleich zeigt 11.400 €/Monat Netto-Hebel; 10 %-Sandbox testet Angebots-Research-Agenten; Hub-and-Spoke-CoE übernimmt 3 weitere Prozesse.',
        },
        {
          stepNumber: 4,
          title: 'Executive-Abnahme',
          detail: 'Keine PowerPoint-Versprechen, sondern reale Live-Metriken zu Durchlaufzeit, Fehlerkosten, Sicherheit und Team-Zufriedenheit.',
        },
      ],
    },
    praxisScenario: {
      title: 'CEO will „sofort 20 autonome Agenten bis Monatsende“',
      situation:
        'Nach einer Branchenkonferenz fordert der CEO eine Kehrtwende: „Vergesst die langsamen Grundlagen — wir bauen diesen Monat überall autonome Multi-Agenten!“',
      challenge:
        'Ohne saubere Daten, RBAC, Evals und Governance würden 20 autonome Agenten sofort an pⁿ-Fehlern, Security-Lücken und Ablehnung scheitern.',
      solution:
        'Du nutzt das 70/20/10-Modell konstruktiv: Du gibst dem Innovationsdrang einen geschützten 10-%-Platz in der Sandbox mit messbaren Agenten-KPIs — sicherst aber 90 % des Budgets für belastbare Workflows, Compliance und echten Payback ab.',
    },
    antiPatterns: [
      {
        title: '100 % Hype-Wetten ohne Fundament',
        symptom: 'Man stürzt sich sofort auf komplexe Multi-Agent-Schwärme, obwohl weder Baseline noch ACL-gesichertes RAG existiert.',
        fix: '70/20/10-Disziplin einhalten und Fundamente in den ersten 30 Tagen liefern.',
      },
      {
        title: 'Erfolg nur an „Anzahl gestarteter KI-Projekte“ messen',
        symptom: 'Das Board feiert „32 laufende Piloten“, von denen nur 2 echten Wert liefern.',
        fix: 'Weniger Initiativen, dafür sauber in Produktion bis zum belegten ROI und stabilen Evals.',
      },
    ],
    drills: [
      {
        id: 'T3-D1',
        question: 'Welchen Zweck erfüllt die 70/20/10-Aufteilung in einer Unternehmens-KI-Strategie?',
        options: [
          {
            id: 'a',
            label: 'Sie sorgt dafür, dass 70 % der Zeit nur über Compliance geredet wird.',
            rationale: 'Falsch — Governance ist Ermöglicher, nicht Selbstzweck.',
          },
          {
            id: 'b',
            label: 'Sie balanciert verlässlichen Kurzfrist-Nutzen (70 % Core) und strategische Prozess-Orchestrierung (20 %) mit begrenzten Zukunftswetten (10 % Agenten-Sandboxes).',
            rationale: 'Exakt! So entstehen frühe Erfolge und CFO-Vertrauen bei kontrollierter Innovationskraft.',
          },
          {
            id: 'c',
            label: 'Sie schreibt vor, dass genau 70 % aller Mitarbeitenden entlassen werden.',
            rationale: 'Völliger Unsinn.',
          },
        ],
        correctOptionId: 'b',
        takeaway: '70/20/10 schützt das Portfolio vor Blindflug und sichert frühen, messbaren Business Value.',
      },
      {
        id: 'T3-D2',
        question: 'Welcher Meilenstein gehört realistischerweise in die ersten 30 Tage (Phase 1) einer 90-Tage-Transformation?',
        options: [
          {
            id: 'a',
            label: 'Bereits 12 vollautonome Multi-Agenten-Prozesse ohne menschliche Freigabe live schalten.',
            rationale: 'Gefährlicher Blindflug ohne Daten-Readiness, Governance und Evals.',
          },
          {
            id: 'b',
            label: 'Governance-/Betriebsrats-Rahmen klären, sichere Basis-Nutzung (Shadow-AI-Ablösung) starten, Baseline messen, Champions benennen und erstes Golden Dataset anlegen.',
            rationale: 'Genau richtig! Damit stehen die Leitplanken für einen erfolgreichen Produktiv-Launch in Phase 2.',
          },
          {
            id: 'c',
            label: 'Monatelang nur theoretische Strategie-Folien schreiben ohne ersten Nutzerkontakt.',
            rationale: 'Verliert Tempo — Phase 1 liefert bereits konkrete sichere Werkzeuge und Messbasen.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Tage 1–30 bauen das Sicherheits-, Daten- und Champion-Fundament inkl. erstem schnellen Nutzen.',
      },
    ],
    practiceTask: {
      title: 'Executive Capstone: Dein 90-Tage-Transformationsplan (70/20/10)',
      scenario: 'Du übernimmst als Digital Transformation Lead die Verantwortung für ein 800-Personen-Unternehmen mit hohem E-Mail-/Vertragsaufkommen, aktiver Shadow AI, skeptischem Betriebsrat und strengem CFO.',
      prompt:
        'Formuliere deinen kompakten Vorstands-Plan: (1) 70/20/10-Portfolio mit je einem konkreten Use Case, (2) 30/60/90-Tage-Meilensteine mit klaren Go/No-Go-Gates und (3) wie du Technik (Evals, Guardrails, RAG/MCP), CFO-ROI und Change Management zusammendenkst.',
      placeholder:
        '1. 70/20/10-Portfolio:\n2. Tage 1–30 (Fundament & Gates):\n3. Tage 31–60 (Leuchtturm live):\n4. Tage 61–90 (Skalierung & CFO-Review):',
      successCriteria: [
        'Alle drei Portfolio-Buckets (70 % Core/Buy, 20 % Orchestrate-Workflow, 10 % Sandbox-Agent) mit realistischen Use Cases gefüllt',
        'Klare 30 / 60 / 90-Tage-Phasen mit messbaren Abnahme-Gates (Baseline, Eval-Quote, Security/Governance)',
        'Integration von Technik/Sicherheit (RAG/ACL, HITL, Guardrails), Governance/Betriebsrat und Peer-Champions',
        'CFO-taugliche ROI-/Unit-Economics-Steuerung klar verankert',
      ],
      sampleSolution:
        '90-Tage Executive Transformation Plan (800 MA):\n1. 70/20/10-Portfolio:\n- 70 % Core: DSGVO-sicheres Enterprise-AI-Portal (Buy, SSO, Zero-Data-Retention) + ACL-gesichertes Wissens-RAG zur Shadow-AI-Ablösung.\n- 20 % Differenzierung: Orchestrierter Kundenservice- & Vertragsprüfungs-Workflow (JSON-Kontrakt, MCP-Anbindung, HITL bei Risiko > 500 €, Evals).\n- 10 % Exploration: Sandbox für dynamischen Angebots-Research-Agenten mit strengem Budget- und Circuit-Breaker-Deckel.\n\n2. Tage 1–30 (Fundament):\n- Betriebsrat-Rahmenvereinbarung (keine Einzelüberwachung), Ampel-Leitfaden, Portal-Rollout, Wahl von 12 Peer-Champions, Baseline-Messung & Golden Dataset (60 Fälle).\n- Gate 1: Legal/BR grün & Eval-Set abgenommen.\n\n3. Tage 31–60 (Produktion):\n- Livegang Workflow im HITL-Modus mit Observability, Prompt-Injection-Schutz und wöchentlichen Champion-Sprechstunden.\n- Gate 2: < 2 % kritische Fehler im Eval, volle Trace-Abdeckung.\n\n4. Tage 61–90 (Wertbeleg & CoE):\n- CFO-Abgleich anhand Unit Economics & Durchlaufzeit (Ziel: Payback < 8 Monate), CoE-Hub-Standardisierung und Freigabe von Welle 2.',
      evaluationKeywords: ['70', '20', '10', '30', '60', '90', 'baseline', 'eval', 'betriebsrat', 'cfo', 'champion', 'coe', 'guardrail'],
    },
  },
];
