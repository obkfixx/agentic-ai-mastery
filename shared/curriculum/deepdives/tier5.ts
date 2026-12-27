import type { ModuleDeepDive } from '../../types.js';

export const TIER_5_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'T1',
    architectureSummary:
      'Die meisten KI-Programme scheitern nicht am Sprachmodell, sondern an fehlender Akzeptanz, Unsicherheit im Arbeitsalltag und falscher Messung. Ein tragfähiges Rollout-Design kombiniert eine geschützte Spielwiese (Safe Sandbox mit echten Enterprise-Guardrails), feste Peer-Champions direkt in den Teams und rein team-aggregierte Adoption-Kennzahlen ohne Einzelüberwachung. Gleichzeitig schützt es vor einem oft übersehenen Risiko zuverlässig wirkender Systeme: dem Automation Bias, bei dem Mitarbeitende KI-Vorschläge aus Routine blind abnicken statt kritisch zu prüfen.',
    mustKnowTakeaways: [
      'Ohne psychologische Sicherheit („Fehler melden ist ausdrücklich erwünscht“) melden Teams Probleme nicht — und weichen im Stillen auf private Shadow-AI-Tools aus.',
      'Richtwert für wirksame Begleitung: 1 Peer-Champion auf 10–15 Mitarbeitende (1:10–1:15) mit fest geblockter Wochenzeit statt „nebenbei nach Feierabend“.',
      'Messen Sie Adoption immer team-aggregiert (z. B. Gruppengröße ≥ 10) und im Einklang mit dem Betriebsrat — niemals als Rangliste einzelner Mitarbeitender.',
      'Vorsicht vor Automation Bias: Eine blinde Akzeptanzrate von ≥ 90 % oder „0 gemeldete Fehler“ trotz intensiver Nutzung ist kein Erfolgszeichen, sondern ein Warnsignal.',
    ],
    devTranslations: [
      {
        devSays: 'Psychologische Sicherheit & Safe Sandbox',
        plainMeaning:
          'Eine offiziell freigegebene, datenschutzsichere Testumgebung ohne Haftungsangst, kombiniert mit einer offenen Lern- und Fehlerkultur im Team.',
        businessImpact:
          'Trocknet Shadow AI sofort aus: Mitarbeitende probieren Neues im geschützten Firmenraum aus statt riskante Daten in private Web-Accounts zu kopieren.',
      },
      {
        devSays: 'Peer-Champions (1:10–1:15)',
        plainMeaning:
          'Geschulte Kolleginnen und Kollegen aus der eigenen Abteilung, die konkrete Alltagsfragen auf Augenhöhe übersetzen, statt dass eine ferne IT-Abteilung abstrakte Schulungen hält.',
        businessImpact:
          'Vervielfacht die nachhaltige Nutzung in den ersten 90 Tagen — vorausgesetzt, die Champions bekommen echte Arbeitszeit dafür freigestellt.',
      },
      {
        devSays: 'Team-aggregierte Adoption-Metriken (BR-konform)',
        plainMeaning:
          'Auswertungen erfolgen ausschließlich auf Abteilungs- oder Gruppenebene (Mindestgröße z. B. 10 Personen) statt als Einzelprotokoll pro Person.',
        businessImpact:
          'Ermöglicht zielgerichtete Unterstützung schwacher Bereiche, ohne gegen § 87 Abs. 1 Nr. 6 BetrVG oder das Vertrauen der Belegschaft zu verstoßen.',
      },
      {
        devSays: 'Schutz vor Automation Bias',
        plainMeaning:
          'Eingebaute Stichproben, leichte Fehler-Meldeknöpfe und bewusste Prüf-Routine verhindern, dass Menschen bei überzeugend klingenden KI-Antworten aufhören mitzudenken.',
        businessImpact:
          'Schützt vor schleichenden Qualitätsverlusten und teuren Fehlentscheidungen — besonders bei hoch klingenden Quoten wie „95 % ungeprüft übernommen“.',
      },
    ],
    blueprint: {
      title: 'Team-aggregiertes Adoption- & Bias-Schema',
      filename: 'aggregated-adoption-schema.json',
      format: 'json',
      subtitle:
        'BR-konforme Rollout-Telemetrie auf Teamebene inklusive Champion-Quote und Frühwarnung für Automation Bias.',
      code: `{
  "reportingLevel": "team-aggregated",
  "minGroupSizeForDisplay": 10,
  "individualTrackingAllowed": false,
  "worksCouncilApproved": true,
  "enablement": {
    "safeSandboxAvailable": true,
    "championTargetRatio": "1:12",
    "championDedicatedHoursPerWeek": 3
  },
  "teamMetrics": {
    "weeklyActiveTeamSharePct": 74,
    "reportedIssuesCount": 14,
    "blindAcceptRatePct": 68,
    "automationBiasAlertThresholdPct": 90
  },
  "reviewCadence": "bi-weekly-retrospective"
}`,
      annotations: [
        {
          label: 'reportingLevel / minGroupSizeForDisplay',
          explanation:
            'Erzwingt Datenschutz und Mitbestimmung direkt im Datenmodell: Gruppen unter 10 Personen werden nicht ausgewiesen, Individual-Tracking ist gesperrt.',
        },
        {
          label: 'enablement',
          explanation:
            'Koppelt den Rollout an reale Befähigung: sichere Sandbox, ein Peer-Champion je 12 Personen und 3 fest eingeplante Wochenstunden.',
        },
        {
          label: 'teamMetrics / automationBiasAlertThresholdPct',
          explanation:
            '14 gemeldete Fehler belegen gesunde Prüfkultur; steigt die blinde Annahmequote über 90 %, schlägt das System gezielt Alarm.',
        },
        {
          label: 'reviewCadence',
          explanation:
            'Alle zwei Wochen werden Reibungspunkte offen im Team besprochen statt Quartalszahlen hinter verschlossenen Türen zu werten.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Wo genau können unsere Teams ab Tag 1 risikofrei üben — und haben wir mindestens einen freigestellten Peer-Champion pro 10–15 Mitarbeitende benannt?',
        goodAnswer:
          'Offizielle Safe Sandbox mit Enterprise-ZDR-Zugang, namentlich benannte Champions im Fachbereich und klar geblocktes Stundenkontingent pro Woche.',
        redFlag:
          '„Wir schicken eine Rundmail mit dem Link zu einem zweistündigen Video — das reicht als Enablement.“',
      },
      {
        question:
          'Wie messen wir den Rollout-Fortschritt, ohne auf Personenebene zu überwachen — und wie ist das mit dem Betriebsrat abgestimmt?',
        goodAnswer:
          'Rein team-aggregierte Kennzahlen ab einer Mindestgruppengröße (z. B. 10), vertraglich abgestimmt im Rahmen einer Betriebsvereinbarung.',
        redFlag:
          '„Ich exportiere einfach jeden Freitag eine Liste, welcher Kollege die wenigsten Prompts geschrieben hat.“',
      },
      {
        question:
          'Woran erkennen wir, ob Mitarbeitende die KI kritisch gegenprüfen statt Vorschläge nur noch blind durchzuklicken?',
        goodAnswer:
          'Beobachtung von blinder Annahmequote, gemeldeten Korrekturen (Ziel: nicht Null!) und regelmäßigen, schuld-freien Stichproben-Reviews.',
        redFlag:
          '„96 % Akzeptanzrate und null gemeldete Fehler seit zwei Monaten — damit können wir die Prüfung komplett abschaffen.“',
      },
    ],
    dialogueCheck: {
      title: 'Change- & Leadership-Dialog: Adoption & Kultur',
      description:
        'Sichern Sie echte Nutzung ab, ohne Vertrauen, Mitbestimmung oder Qualität zu opfern.',
      scenarios: [
        {
          id: 'T1-DLG-1',
          speakerRole: 'Bereichsleitung Vertrieb',
          statement:
            '„Im Team Einkauf klicken 94 % die KI-Vorschläge sofort ohne Änderung durch und es gab null Fehlermeldungen. Genau dieses Muster sollten alle Abteilungen kopieren!“',
          options: [
            {
              id: 'a',
              label:
                '„Großartig, dann sollten wir den Einkauf als Vorbild prämieren und alle Qualitätskontrollen halbieren.“',
              rationale:
                'Verkennt ein klassisches Warnzeichen für gefährliche Routine-Nachlässigkeit (Automation Bias).',
            },
            {
              id: 'b',
              label:
                '„Vorsicht — 94 % Blindannahme und null Fehler-Meldungen sind ein klares Automation-Bias-Signal. Wir sollten sofort Stichproben ziehen und den Fehler-Meldebutton aktiv ermutigen.“',
              rationale:
                'Stützt sich auf die Human-Factors-Praxis (Parasuraman & Manzey) und schützt die Prozessqualität rechtzeitig.',
            },
            {
              id: 'c',
              label:
                '„Dann schalten wir die KI im Einkauf ab sofort komplett ab, die Mitarbeitenden sind offensichtlich zu unaufmerksam.“',
              rationale:
                'Bestraft das Team statt das Prüf- und Feedback-Design zu verbessern.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'T1-DLG-2',
          speakerRole: 'HR- & Enablement-Partner',
          statement:
            '„Für die 120 Leute im Kundenservice benennen wir zwei Freiwillige als KI-Champions — die sollen das einfach neben ihrem vollen Tagesgeschäft mitmachen.“',
          options: [
            {
              id: 'a',
              label:
                '„Super effizient, das kostet uns null Stunden Produktivität.“',
              rationale:
                'Zwei Personen ohne Zeitbudget für 120 Kolleginnen und Kollegen (1:60) führt zwangsläufig zu Überlastung und verpuffender Wirkung.',
            },
            {
              id: 'b',
              label:
                '„Champions bringen nichts — lieber stellen wir nur ein externes Schulungsvideo ins Intranet.“',
              rationale:
                'Reine Videos ändern selten eingespielte Arbeitsabläufe im Team.',
            },
            {
              id: 'c',
              label:
                '„Bei 120 Mitarbeitenden brauchen wir eher 8–12 Peer-Champions (Quote 1:10–1:15) und verbindlich geblockte Stunden pro Woche, damit das Netzwerk wirklich trägt.“',
              rationale:
                'Richtige Dimensionierung und echte Arbeitszeit-Freigabe sind der entscheidende Hebel für nachhaltige Adoption.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'T1-DLG-3',
          speakerRole: 'Abteilungsleiter Finanzen',
          statement:
            '„Die Nutzung stockt. Ich möchte ab Montag eine Einzel-Auswertung je Mitarbeiter bekommen, um gezielt nachzufragen, wer die KI verweigert.“',
          options: [
            {
              id: 'a',
              label:
                '„Individuelles Tracking verletzt Mitbestimmung und zerstört sofort die psychologische Sicherheit. Lasst uns team-aggregierte Zahlen nutzen und in offenen Kurzgesprächen fragen, wo das Tool konkret hakt.“',
              rationale:
                'Behebt die eigentliche Hürde im Arbeitsalltag, statt Druck und Ausweichverhalten zu erzeugen.',
            },
            {
              id: 'b',
              label:
                '„Gute Idee, wir hängen die Top- und Flop-Liste zusätzlich wöchentlich im Flur aus.“',
              rationale:
                'Rechtlich hochriskant (§ 87 Abs. 1 Nr. 6 BetrVG) und vergiftet jede Lernkultur.',
            },
            {
              id: 'c',
              label:
                '„Dann verzichten wir ab sofort auf jegliche Messzahlen, auch auf Teamebene.“',
              rationale:
                'Ohne aggregierte Team-Indikatoren erkennen Sie nicht, wo Enablement oder Prozessanpassung nötig ist.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 't1-parasuraman-manzey',
        title: 'Complacency and Bias in Human Use of Automation: An Attentional Integration',
        authorsOrOrg: 'Raja Parasuraman & Dietrich H. Manzey (Human Factors)',
        year: '2010',
        kind: 'paper',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21077562/',
        relevance:
          'Standardreferenz für Automations-Nachlässigkeit (Complacency) und Automation Bias bei menschlicher Überwachung zuverlässig wirkender Systeme.',
        keyTakeaway:
          'Wo Menschen blind übernehmen statt kritisch zu prüfen, kippen Sicherheitsnetze — aktive Fehlerkultur und Stichproben-Design sind unverzichtbar.',
      },
      {
        id: 't1-nist-ai-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF 1.0 & SI RMF 2.0 Draft)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2026',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Verankert organisatorische Rollen, Feedback-Kanäle, psychologische Sicherheit und laufendes Monitoring (inkl. NIST AI 600-1 & SI RMF 2.0 Entwurf vom Dez. 2026).',
        keyTakeaway:
          'Technische Kontrollen wirken nur im Zusammenspiel mit geschulten Menschen, klaren Eskalationswegen und gelebter Rückmeldekultur.',
      },
      {
        id: 't1-nist-genai-600-1',
        title: 'Artificial Intelligence Risk Management Framework: Generative AI Profile (NIST AI 600-1)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2024',
        kind: 'standard',
        url: 'https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf',
        relevance:
          'Konkretisiert organisatorische Change-, Schulungs- und Governance-Maßnahmen speziell für Generative-AI-Risiken wie Konfabulation, Datenschutz und Automation Bias.',
        keyTakeaway:
          'Ergänzt das allgemeine AI RMF um praxisnahe Kontrollen für Teams, die LLMs im Unternehmensalltag einführen.',
      },
      {
        id: 't1-eu-ai-act-literacy',
        title: 'Verordnung (EU) 2024/1689 — EU AI Act (Art. 4 KI-Kompetenz, Digital Omnibus 2026)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2026',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
        relevance:
          'Verankert systematische KI-Befähigung (Art. 4 seit Feb. 2025, behördlich beaufsichtigt seit Aug. 2026; durch Digital Omnibus vom 27.07.2026 ohne starres individuelles Pflichtniveau).',
        keyTakeaway:
          'Rollenbezogene Enablement- und Champion-Programme erfüllen Business-Adoption und rechtliche Kompetenzpflicht zugleich.',
      },
    ],
  },
  {
    moduleId: 'T2',
    architectureSummary:
      'Ein Hub-and-Spoke Center of Excellence (CoE) vermeidet die zwei häufigsten Organisationsfehler: den langsamen Elfenbeinturm, bei dem jede Fachidee monatelang im Stau steht, und unkontrollierten Wildwuchs ohne Sicherheitsnetz. Der schlanke zentrale Hub stellt genau einmal die gemeinsamen Leitplanken bereit — vor allem das zentrale LLM- und MCP-Gateway für Kostentransparenz, Sicherheit und Anbieter-Unabhängigkeit sowie klare Test-Standards. Die dezentralen Fachbereiche (Spokes) entwickeln und verantworten ihre eigenen Anwendungsfälle direkt am Geschäftswert und kommen über ein klares Fast-Track-Intake in unter fünf Werktagen zur Entscheidung.',
    mustKnowTakeaways: [
      'Ein zentrales LLM- & MCP-Gateway bündelt FinOps-Limits, Sicherheitsprotokolle und Anbieter-Wechsel an genau einer Stelle — jeder Spoke nutzt es einfach mit.',
      'Hub-and-Spoke statt Elfenbeinturm: Zentrale Plattform & Standards im Hub, Prozesswissen & KPI-Verantwortung in den dezentralen Spokes.',
      'Fast-Track-Intake unter 5 Werktagen (< 5 Tage): Risikoarme Standardideen werden in ca. 48 Stunden durchgewunken, nur echte Hochrisiko-Fälle landen im Governance-Board.',
      'Agentic Coding beschleunigt die Software-Erstellung stark — verschiebt den Engpass aber in Review, Tests und QA-Governance entlang des SDLC.',
    ],
    devTranslations: [
      {
        devSays: 'LLM- & MCP-Gateway',
        plainMeaning:
          'Eine einzige interne Schaltstelle, über die sämtliche KI-Anfragen und Tool-Verbindungen des Unternehmens laufen statt dutzender direkter Einzelverbindungen zu externen Anbietern.',
        businessImpact:
          'Schützt vor Vendor Lock-in, erzwingt Budgetgrenzen sowie Sicherheitsregeln zentral und spart den Fachbereichen wiederholte Einzelprüfungen.',
      },
      {
        devSays: 'Hub-and-Spoke CoE vs. Elfenbeinturm',
        plainMeaning:
          'Statt dass ein zentrales Spezialisten-Team alle Ideen allein baut (Flaschenhals), stellt der Hub Plattform, Standards und Coaching bereit — die Fachbereiche (Spokes) liefern ihre Lösungen selbstständig.',
        businessImpact:
          'Skaliert KI in die Breite, ohne dass Fachbereichs-Initiativen an begrenzten IT-Ressourcen verhungern oder Sicherheitsregeln umgehen.',
      },
      {
        devSays: 'Agentic Coding & SDLC/QA-Governance',
        plainMeaning:
          'Entwicklungsteams nutzen KI-Agenten zum Schreiben von Code und Tests. Dadurch entsteht Code viel schneller — der gesamte Software-Lebenszyklus (SDLC) braucht aber schärfere menschliche Reviews, Pflicht-Tests und Secret-Schutz.',
        businessImpact:
          'Der Flaschenhals verlagert sich vom Tippen zum Prüfen: Ohne QA-Governance wächst unbemerkte Sicherheits- und Wartungsschuld.',
      },
      {
        devSays: 'Fast-Track-Intake (< 5 Tage)',
        plainMeaning:
          'Ein standardisierter Kurz-Check für neue KI-Ideen, der in unter fünf Werktagen (bei niedrigem Risiko oft in 48 Stunden) eine klare Entscheidung liefert: Selbstbau, Hub-Unterstützung oder Board-Prüfung.',
        businessImpact:
          'Nimmt Teams jeden Anreiz für heimliche Umgehungswege (Shadow AI), weil der offizielle Weg schnell, transparent und berechenbar ist.',
      },
    ],
    blueprint: {
      title: 'Gateway-, CoE- & Intake-Governance-Policy',
      filename: 'llm-gateway-intake-policy.json',
      format: 'json',
      subtitle:
        'Bündelt zentrale Plattform-Leitplanken, verbindliche Intake-SLAs (< 5 Tage) und Agentic-Coding-Prüfregeln.',
      code: `{
  "operatingModel": "hub-and-spoke-coe",
  "gateway": {
    "centralEndpoint": "https://ai-gw.internal/v1",
    "allowedProviders": ["eu-cloud-api", "on-prem-open-weight"],
    "mcpRegistryRequired": true,
    "centralFinOpsAndSecurityLogs": true
  },
  "intakeSlaWorkdays": {
    "lowRiskFastTrack": 2,
    "standardReviewMax": 4,
    "highRiskBoardEscalation": 10
  },
  "sdlcAgenticCoding": {
    "requireHumanPrReview": true,
    "mandatoryAutomatedTestGate": true,
    "blockSecretsInPrompts": true
  }
}`,
      annotations: [
        {
          label: 'gateway',
          explanation:
            'Alle Projekte laufen über einen einzigen internen Endpunkt mit zentralem FinOps-/Sicherheits-Logging und freigegebenen EU-/On-Prem-Anbietern.',
        },
        {
          label: 'mcpRegistryRequired',
          explanation:
            'Neue MCP-Tool-Anbindungen werden einmal zentral registriert und geprüft — dann dürfen mehrere Spokes sie sofort sicher wiederverwenden.',
        },
        {
          label: 'intakeSlaWorkdays',
          explanation:
            'Verbindliche Geschwindigkeitszusage: Risikoarme Ideen in 2 Tagen, Standard-Reviews maximal in 4 Tagen (< 5 Werktage).',
        },
        {
          label: 'sdlcAgenticCoding',
          explanation:
            'Sichert Tempo durch KI-Coding-Agenten ab: kein Produktiv-Release ohne menschliches Code-Review, automatisierte Tests und Secret-Sperre.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Laufen alle Pilot- und Produktiv-Anfragen schon über ein gemeinsames LLM- und MCP-Gateway — oder pflegt jedes Team eigene API-Keys und Provider-Verträge?',
        goodAnswer:
          'Zentrales Gateway mit einheitlichem Logging, Budget-Limits pro Kostenstelle und austauschbaren Modell-Endpunkten.',
        redFlag:
          '„Jedes Team schließt einfach selbst den Vertrag ab, der ihm gefällt — Hauptsache es geht schnell voran.“',
      },
      {
        question:
          'Wie lange wartet ein Fachbereich vom Einreichen einer risikoarmen KI-Idee bis zur offiziellen Freigabe im CoE?',
        goodAnswer:
          'Verbindliches Fast-Track-SLA unter 5 Werktagen (z. B. 48 Stunden bei niedrigem Risiko), klares Self-Service-Template und nur Hochrisiko im Board.',
        redFlag:
          '„Alle Anfragen durchlaufen das monatliche Architektur-Gremium — im Schnitt dauert die Freigabe sechs bis acht Wochen.“',
      },
      {
        question:
          'Wie haben wir Review, Testabdeckung und Sicherheitsprüfung (SDLC/QA) angepasst, seit unsere Entwickler Agentic-Coding-Werkzeuge nutzen?',
        goodAnswer:
          'Pflicht zu menschlicher Code-Prüfung (PR-Review), automatisierten Test-/Sicherheits-Gates, Secret-Scanning und nachvollziehbaren Lizenz-/Qualitätsregeln.',
        redFlag:
          '„Die Agenten schreiben und deployen Code direkt schneller als je zuvor — so ausführliche Reviews brauchen wir nicht mehr.“',
      },
    ],
    dialogueCheck: {
      title: 'Operating-Model-Dialog: CoE, Gateway & SDLC',
      description:
        'Halten Sie das Gleichgewicht zwischen Tempo in den Fachbereichen und zentraler Sicherheit.',
      scenarios: [
        {
          id: 'T2-DLG-1',
          speakerRole: 'CIO',
          statement:
            '„Damit nichts schiefgeht, soll künftig ausschließlich unser 8-köpfiges zentrales KI-Team jede einzelne Idee aus dem gesamten Konzern selbst entwickeln.“',
          options: [
            {
              id: 'a',
              label:
                '„Ein reines Zentralteam wird schnell zum Elfenbeinturm-Flaschenhals. Besser ist Hub-and-Spoke: Der Hub liefert Gateway, Standards und Sicherheit — die Spokes bauen ihre Fachfälle selbst über ein < 5-Tage-Intake.“',
              rationale:
                'Skaliert echte Umsetzungskraft, während Sicherheit, Kostenkontrolle und Architektur zentral verankert bleiben.',
            },
            {
              id: 'b',
              label:
                '„Perfekt, acht Personen können problemlos gleichzeitig 50 Fachabteilungen bedienen und jede Rückfrage sofort lösen.“',
              rationale:
                'Erzeugt monatelange Rückstaus und zwingt motivierte Teams in inoffizielle Shadow AI.',
            },
            {
              id: 'c',
              label:
                '„Wir lösen das zentrale Team sofort komplett auf — jede Abteilung macht ab morgen komplett ihr eigenes Ding ohne Standards.“',
              rationale:
                'Verursacht Wildwuchs, Sicherheitslücken, doppelte Lizenzkosten und fehlende Daten-Governance.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'T2-DLG-2',
          speakerRole: 'VP Engineering',
          statement:
            '„Seit wir Agentic-Coding-Tools einsetzen, produzieren wir doppelt so viel Code pro Sprint. Um das Tempo zu halten, schlage ich vor, die menschlichen Pull-Request-Reviews zu überspringen.“',
          options: [
            {
              id: 'a',
              label:
                '„Super Vorschlag, das spart sofort weitere 30 % Entwicklerzeit.“',
              rationale:
                'Lässt subtile Sicherheits-, Architektur- und Lizenzfehler ungeprüft in Produktion fließen.',
            },
            {
              id: 'b',
              label:
                '„Dann verbieten wir Coding-Agenten sofort wieder im gesamten Unternehmen.“',
              rationale:
                'Verschenkt reale Produktivitätsgewinne statt die QA-Leitplanken an das höhere Tempo anzupassen.',
            },
            {
              id: 'c',
              label:
                '„Tempo ja, Blindflug nein: Mehr generierter Code macht automatische Test-Gates, Secret-Blocker und verbindliche menschliche Reviews sogar noch wichtiger als früher.“',
              rationale:
                'Verankert professionelle SDLC-Governance genau dort, wo sich der Engpass bei Agentic Coding hin verlagert.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'T2-DLG-3',
          speakerRole: 'Head of Marketing',
          statement:
            '„Warum müssen wir über ein internes LLM-Gateway gehen? Wenn ich mich direkt beim Anbieter anmelde, kann ich fünf Minuten später loslegen.“',
          options: [
            {
              id: 'a',
              label:
                '„Weil wir neue Marketing-Ideen erst durch eine Grundsatz-Kommission bremsen wollen.“',
              rationale:
                'Verteidigt Bürokratie statt des tatsächlichen Business-Nutzens.',
            },
            {
              id: 'b',
              label:
                '„Das Gateway ist kein Bremser, sondern Ihr Schutzschild: Datenschutz (ZDR), Budget-Schutz und spätere Anbieter-Wechsel funktionieren dort automatisch — und Ihr Fast-Track dauert unter 5 Tagen.“',
              rationale:
                'Macht den Mehrwert für Fachbereiche sofort greifbar und erhält gleichzeitig Architektur-Kontrolle.',
            },
            {
              id: 'c',
              label:
                '„Stimmt, nutzen Sie ruhig weiter eigene Kreditkarten-Konten — das sparen wir uns für die nächste Revision auf.“',
              rationale:
                'Akzeptiert offenen Datenabfluss, Kosten-Blindflug und Lock-in.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 't2-nist-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF 1.0 & SI RMF 2.0 Draft)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2026',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Liefert das organisatorische Rollen- und Governance-Fundament für wiederkehrende Intake-Gates und Verantwortlichkeitsgrenzen im CoE (ergänzt durch NIST AI 600-1 & die SI Agent Standards Initiative 2026).',
        keyTakeaway:
          'Klare Aufgabenverteilung zwischen zentralem Govern-/Plattform-Team und dezentralen Fachbereichen beschleunigt sichere Skalierung.',
      },
      {
        id: 't2-ref-arch-2026',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu & Qinghua Lu (arXiv:2610.14818)',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Strukturiert Enterprise-Agenten-Integration in zehn sauber getrennte Verantwortlichkeiten mit expliziten Boundary-Invarianten und Variationspunkten.',
        keyTakeaway:
          'Plattform-Verantwortlichkeiten (Gateway, Identity, Policy, Evaluation) lassen sich zentral standardisieren, während Fachprozesse austauschbar in den Spokes bleiben.',
      },
      {
        id: 't2-otel-mcp',
        title: 'OpenTelemetry Semantic Conventions for GenAI & MCP (Development)',
        authorsOrOrg: 'OpenTelemetry',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/open-telemetry/semantic-conventions-genai',
        relevance:
          'Neues kanonisches OpenTelemetry-Repository für GenAI- & MCP-Telemetrie-Attribute im Plattform-Hub (Status: Development — schema-stabile Wrapper im Gateway einplanen).',
        keyTakeaway:
          'Einheitliches MCP-Tracing im Hub schafft FinOps-Transparenz und Sicherheitsaudits über sämtliche Spokes hinweg ohne Zusatzaufwand je Fachbereich.',
      },
    ],
  },
  {
    moduleId: 'T3',
    architectureSummary:
      'Als Transformations-Managerin oder Transformations-Manager führen Sie auf Vorstandsebene alle Stränge — Technik-Verständnis, Wirtschaftlichkeit, Risiko und Kultur — in einem belastbaren 90-Tage-Plan zusammen. Ein ausgewogenes 70/20/10-Portfolio schützt vor teurem Hype, indem der Großteil des Budgets schnelle, sichere Verbesserungen finanziert und autonome Experimente klar in einer kleinen Sandbox begrenzt bleiben. Klare 30/60/90-Tage Stop-Go-Gates und echte Ergebnis-Kennzahlen (Outcome-KPIs) ersetzen dabei jede Prestige-Zählung von „laufenden Piloten“.',
    mustKnowTakeaways: [
      '70/20/10-Portfolio-Regel: 70 % bewährte Core-/Quick-Win-Fälle (schneller Payback, Shadow-AI-Ablösung), 20 % strukturierte Workflows mit klaren Eval-Gates, maximal 10 % Sandbox-Agenten mit Circuit Breaker.',
      'Harte 30/60/90-Tage Stop-Go-Gates: Tag 30 = Baseline, ZDR/GBV & Enablement; Tag 60 = Eval-Gate & Leuchtturm live; Tag 90 = CFO-Abgleich entscheidet nüchtern über Skalieren oder Abschalten.',
      'Messen Sie ausschließlich Outcome-KPIs (Durchlaufzeit, Kosten pro Vorgang, Fehlerquote, Netto-Hebel) — niemals Eitelkeitskennzahlen wie „Anzahl gestarteter Piloten“ oder „Prompt-Klicks“.',
      'Auf die Forderung „Wir brauchen sofort 20 autonome Agenten“ antworten Sie souverän mit Risikoschichtung, 70/20/10-Rahmen und messbarem Nachweis in einem ersten Leuchtturm-Prozess.',
    ],
    devTranslations: [
      {
        devSays: '70/20/10-Portfolio',
        plainMeaning:
          'Budget-Aufteilung in drei Risikoklassen: 70 % sichere Alltags-Entlastung, 20 % prozessintegrierte Workflows mit Schnittstellen und Prüf-Gates, 10 % kontrollierte Zukunftswetten in der Sandbox.',
        businessImpact:
          'Sichert frühen Cashflow und Belegschafts-Vertrauen ab, statt das gesamte Jahresbudget auf unausgereifte Agenten-Experimente zu setzen.',
      },
      {
        devSays: '30/60/90-Tage Stop-Go-Gates',
        plainMeaning:
          'Verbindliche Prüfpunkte nach einem, zwei und drei Monaten mit harten Kriterien (Baseline, Recht/Betriebsrat, Eval-Qualität, CFO-Nachrechnung) statt offener Dauer-Piloten.',
        businessImpact:
          'Beendet „Pilotitis“: Vorhaben ohne messbaren Nutzen oder mit roten Sicherheitsampeln werden an Tag 60 oder 90 konsequent gestoppt.',
      },
      {
        devSays: 'Outcome-KPIs statt „Anzahl Piloten“',
        plainMeaning:
          'Berichterstattung zeigt echte Prozessveränderung (z. B. -25 % Bearbeitungszeit, reale Kosten je Fall, Fehlerquote) statt Aktivitätszahlen wie laufender Testprojekte.',
        businessImpact:
          'Liefert Vorstand und CFO eine entscheidungsreife Grundlage — und schützt das Programm vor Kürzungen im nächsten Budget-Zyklus.',
      },
      {
        devSays: 'Souveräne Antwort auf „Sofort 20 autonome Agenten“',
        plainMeaning:
          'Verzicht auf blinden Aktionismus: Statt 20 ungesicherter Projekte parallel zu starten, werden die stärksten Hebel zuerst als feste Workflows mit klarem Gate umgesetzt und Agenten nur in der 10-%-Sandbox bewiesen.',
        businessImpact:
          'Verhindert Kostenexplosionen, Sicherheitsvorfälle und Reputationsschäden — und bringt trotzdem schneller sichtbare Ergebnisse ins Geschäft.',
      },
    ],
    blueprint: {
      title: '90-Tage-Vorstands-Scorecard (70/20/10)',
      filename: 'portfolio-70-20-10-gates.json',
      format: 'json',
      subtitle:
        'Maschinenlesbare Vorstands-Leitplanke für Budget-Balance, Stage-Gates und messbare Outcome-KPIs.',
      code: `{
  "horizonDays": 90,
  "portfolioSplitTargetPct": {
    "coreQuickWins": 70,
    "differentiatingWorkflows": 20,
    "agenticSandboxBets": 10
  },
  "tolerancePctPoints": 5,
  "stageGates": {
    "day30": ["baseline_measured", "gbv_and_zdr_signed", "ai_literacy_started"],
    "day60": ["eval_gate_passed", "lighthouse_live", "no_bloat_pilot_count"],
    "day90": ["cfo_net_benefit_verified", "outcome_kpis_green", "scale_or_stop"]
  },
  "sandboxGuardrails": {
    "requireCircuitBreaker": true,
    "autonomousSwarmAllowed": false
  },
  "reportingKpis": ["cycle_time_reduction_pct", "cost_per_case_euro", "error_rate_pct"]
}`,
      annotations: [
        {
          label: 'portfolioSplitTargetPct',
          explanation:
            'Verankert die 70/20/10-Disziplin verbindlich mit nur ±5 Prozentpunkten Spielraum — schützt vor hype-lastiger Fehlallokation.',
        },
        {
          label: 'stageGates',
          explanation:
            'Kein Schritt vor dem Fundament: Erst Tag-30-Baseline, ZDR und GBV, dann Eval-Gate an Tag 60, dann harte CFO-Entscheidung an Tag 90.',
        },
        {
          label: 'sandboxGuardrails',
          explanation:
            'Auch im 10-%-Experimentierfeld gelten klare Sicherungen (Circuit Breaker Pflicht, keine unkontrollierten Schwärme).',
        },
        {
          label: 'reportingKpis',
          explanation:
            'Ersetzt Eitelkeitsmetriken durch harte Geschäftsergebnisse: Durchlaufzeit, Vollkosten pro Vorgang und reale Fehlerquote.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Wie verteilt sich unser aktuelles KI-Budget konkret auf Core-/Quick-Wins, strukturierte Workflows und echte Sandbox-Agenten — liegen wir im 70/20/10-Korridor?',
        goodAnswer:
          'Transparente Aufteilung in Euro und Prozent (ca. 70/20/10), sodass schnelle Produktivitätsgewinne den riskanteren 10-%-Anteil mitfinanzieren.',
        redFlag:
          '„Ehrlich gesagt fließen über 60 % unseres Budgets in drei autonome Multi-Agent-Studienprojekte ohne Kunden-Go-Live.“',
      },
      {
        question:
          'Welche konkreten Abbruchkriterien lösen an Tag 60 oder Tag 90 ein verbindliches „Stop“ aus — und welche Baseline von Tag 30 dient als Vergleich?',
        goodAnswer:
          'Dokumentierte Ist-Werte von Tag 30, quantifizierte Eval- und Kosten-Schwellen sowie ein klarer Eigentümer, der erfolglose Piloten sauber beendet.',
        redFlag:
          '„Wir verlängern einfach jeden Piloten um ein weiteres Quartal, bis irgendwann gute Ergebnisse sichtbar werden.“',
      },
      {
        question:
          'Welche drei Outcome-KPIs zeigen dem Vorstand am Ende des Quartals den echten Netto-Nutzen statt nur die Zahl laufender Initiativen?',
        goodAnswer:
          'Messbare Prozesskennzahlen wie Durchlaufzeit, Vollkosten pro Vorgang inkl. HITL und Fehlerquote — abgeglichen mit den Finanzen.',
        redFlag:
          '„Unser wichtigstes Erfolgskriterium ist, dass wir dieses Jahr 25 verschiedene KI-Piloten gestartet haben.“',
      },
    ],
    dialogueCheck: {
      title: 'Vorstands-Dialog: Strategie, Fokus & Stop-Go-Gates',
      description:
        'Steuern Sie Top-Down-Ungeduld und Pilotitis ruhig, zahlenbasiert und umsetzungsstark.',
      scenarios: [
        {
          id: 'T3-DLG-1',
          speakerRole: 'CEO (nach einer Fachkonferenz)',
          statement:
            '„Unsere Konkurrenz spricht von KI-Agenten überall. Ich will, dass wir noch dieses Quartal sofort 20 autonome Agenten in allen Bereichen live schalten!“',
          options: [
            {
              id: 'a',
              label:
                '„Wird erledigt — wir beauftragen nächste Woche parallel fünf Beratungen und schalten überall sofort Vollautonomie scharf.“',
              rationale:
                'Verursacht massives Kosten-, Sicherheits- und Kontrollchaos ohne belastbares Fundament.',
            },
            {
              id: 'b',
              label:
                '„Autonome Agenten sind noch überhaupt nicht marktreif — wir warten besser bis mindestens 2028.“',
              rationale:
                'Überlässt Wettbewerbern wertvolle Lern- und Effizienzvorsprünge in risikoarmen Workflows.',
            },
            {
              id: 'c',
              label:
                '„Das Ziel ‚echte Wirkung‘ teilen wir — den Weg schichten wir klug: 70 % schnelle Core-Gewinne, 20 % stabile Workflows mit Eval-Gate und 10 % für zwei scharf begrenzte Agenten-Leuchttürme mit 90-Tage-Beweis.“',
              rationale:
                'Nimmt den strategischen Impuls ernst und überführt ihn in eine sichere, CFO-feste Umsetzungslogik.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'T3-DLG-2',
          speakerRole: 'Programmleitung KI',
          statement:
            '„Unser Statusbericht fürs Board sieht stark aus: 18 aktive Piloten, 420 Workshop-Teilnehmende und 90.000 abgeschickte Prompts — das reicht doch als ROI-Nachweis!“',
          options: [
            {
              id: 'a',
              label:
                '„Das sind Aktivitätszahlen, keine Ergebnisse. Für den Vorstand übersetzen wir das in Outcome-KPIs: Durchlaufzeit, Vollkosten je Vorgang, Fehlerquote und verifizierten Netto-Wertbeitrag an Tag 90.“',
              rationale:
                'Verankert echte Ergebnisverantwortung statt oberflächlicher Eitelkeitskennzahlen.',
            },
            {
              id: 'b',
              label:
                '„Wunderbar, zählen wir nächstes Quartal einfach 30 Piloten — das zeigt enorme Innovationskraft.“',
              rationale:
                'Zementiert klassische Pilotitis ohne Produktivsetzung oder finanziellen Ertrag.',
            },
            {
              id: 'c',
              label:
                '„Streichen wir alle Workshops und Prompts aus dem Projekt, die bringen eh keinen Nutzen.“',
              rationale:
                'Enablement bleibt eine notwendige Grundlage — sie darf nur nicht mit dem Geschäftsergebnis verwechselt werden.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'T3-DLG-3',
          speakerRole: 'Leitung Einkauf',
          statement:
            '„Unser Workflow-Pilot liegt an Tag 90 leider unter dem Ziel-Payback und reißt die Fehler-Schwellen — können wir trotzdem schon mal abteilungsweit skalieren? Es bessert sich bestimmt von allein.“',
          options: [
            {
              id: 'a',
              label:
                '„Klar, bei der Skalierung sinken die Fehlerquoten erfahrungsgemäß immer automatisch.“',
              rationale:
                'Skaliert teure Fehler direkt ins Tagesgeschäft und untergräbt das Vertrauen aller Nutzer.',
            },
            {
              id: 'b',
              label:
                '„Genau dafür haben wir das Stop-Go-Gate an Tag 90: keine Skalierung auf Hoffnung. Wir stoppen den Rollout, prüfen gezielt die Hauptfehlerquelle und geben erst wieder frei, wenn Eval und Unit Economics grün sind.“',
              rationale:
                'Zeigt echte Transformations-Disziplin: Stop-Gates schützen Budget, Qualität und Glaubwürdigkeit des Gesamtprogramms.',
            },
            {
              id: 'c',
              label:
                '„Das scheitert anscheinend — wir beenden das gesamte KI-Programm im Unternehmen sofort.“',
              rationale:
                'Wirft das ganze Portfolio über Bord statt nur den konkret unreifen Einzel-Piloten zu stoppen.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 't3-demystifying-evals',
        title: 'Demystifying Evals for AI Agents',
        authorsOrOrg: 'Anthropic',
        year: '2026',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        relevance:
          'Praxisleitfaden für belastbare Task-Sets, wiederholte Testläufe, Rubrik-Grader sowie Trajectory- vs. Outcome-Checks als Gate vor Produktiv-Releases.',
        keyTakeaway:
          'Kein Skalierungs-Gate an Tag 60/90 ohne reproduzierbare Agenten-Evals — sonst landen Fehler erst beim Kunden.',
      },
      {
        id: 't3-owasp-agentic-2026',
        title: 'OWASP Top 10 for Agentic Applications 2026 (ASI01–ASI10)',
        authorsOrOrg: 'OWASP GenAI Security Project',
        year: '2026',
        kind: 'standard',
        url: 'https://genai.owasp.org/top-10-for-agentic-applications-2026/',
        relevance:
          'Sichert das Executive-Portfolio gegen Goal Hijack (ASI01), Tool-Missbrauch (ASI02), Identity-/Privilege-Abuse (ASI03), Cascading Failures (ASI08) und Rogue Agents (ASI10) ab.',
        keyTakeaway:
          'Gerade der 10-%-Sandbox-Anteil braucht verbindliche Circuit Breaker, Least Privilege und isolierte Testumgebungen nach ASI01–ASI10.',
      },
      {
        id: 't3-ref-arch',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu & Qinghua Lu (arXiv:2610.14818)',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Verbindet Portfolio-Entscheidungen mit tragfähiger Unternehmens-Referenzarchitektur über Legacy-Systeme, IAM und Evaluation hinweg.',
        keyTakeaway:
          'Erfolgreiche Integration plant Governance, Identität, Evaluation und Zustand von Tag 1 als Architekturgrenzen ein.',
      },
      {
        id: 't3-nist-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF 1.0 & SI RMF 2.0 Draft)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2026',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Bietet die übergeordnete Klammer (Govern, Map, Measure, Manage) für die Vorstandsberichterstattung und Go/No-Go-Gates.',
        keyTakeaway:
          'Messbare Gates statt „Anzahl laufender Piloten“ liefern dem Vorstand echte Risikotransparenz und Investitionssicherheit.',
      },
    ],
  },
];
