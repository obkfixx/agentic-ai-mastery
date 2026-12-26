import type { ModuleDeepDive } from '../../types.js';

export const TIER_2_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'W1',
    architectureSummary:
      'Gute KI-Transformation beginnt vor der ersten Entwicklungswoche als nüchterne Portfolio-Entscheidung: Erst Volumen, Fehlerkosten und Datenreife quantifizieren, dann die einfachste tragfähige Lieferform wählen. Standardfunktionen wie Meeting-Transkription werden eingekauft (Buy), differenzierende Kernprozesse über austauschbare APIs verknüpft (Orchestrate), strukturierte Zahlenprognosen gehören in klassisches Predictive ML — und eigene Basismodelle (Build) lohnen fast nie. Gleichzeitig verschiebt Agentic Coding im Software-Lebenszyklus (SDLC) die Kostenstruktur: Das reine Tippen von Code wird viel schneller und günstiger, wodurch Spezifikation, Qualitätssicherung (QA), Sicherheit und Architektur zum echten Engpass und Verhandlungspunkt werden.',
    mustKnowTakeaways: [
      'Lieferstrategie in klarer Reihenfolge: Buy (Standard) → Orchestrate (Kernprozess per API) → Build (Ausnahme). Eigene Basismodelle sind für 99 % der Unternehmen wirtschaftlich unsinnig.',
      'Nicht jedes Prognoseproblem braucht ein LLM: Strukturierte Tabellen (Churn, Nachfrage, Ausfall) sind bei klassischem Predictive ML deutlich günstiger und kalibrierter.',
      'Agentic Coding senkt die reine Programmierzeit deutlich — aber ohne starke Spezifikation, automatisierte Tests und Code-Review entstehen Wartungsschulden im Zeitraffer.',
      'Hochrisiko-Use-Cases (z. B. EU-AI-Act-Hochrisiko wie Bewerber-Ranking) mit schwacher Datenreife gehören bewusst auf „defer“ statt in den ersten Pilot.',
    ],
    devTranslations: [
      {
        devSays: '„Wir folgen Buy / Orchestrate / Build mit austauschbarer Modellschicht.“',
        plainMeaning:
          'Standard-Tools mieten, eigene Prozesse über stabile API-Schnittstellen steuern (damit Modelle austauschbar bleiben) und nur im echten Sonderfall selbst grundlegend bauen.',
        businessImpact:
          'Schützt vor Millionen-Fehlinvestitionen und Vendor Lock-in: Wenn morgen ein besseres oder günstigeres Modell erscheint, wird nur der Stecker getauscht.',
      },
      {
        devSays: '„Predictive ML vs. LLM — falsche Werkzeugwahl treibt TCO hoch.“',
        plainMeaning:
          'Klassisches ML rechnet statistische Muster auf Tabellen; LLMs verstehen und erzeugen Sprache.',
        businessImpact:
          'Senkt laufende Cloud-Kosten oft um eine Größenordnung und liefert nachvollziehbarere Risikozahlen für Vorstand und Revision.',
      },
      {
        devSays: '„Durch Agentic Coding im SDLC sinkt unsere Build-Phase spürbar — QA wird der Engpass.“',
        plainMeaning:
          'KI-Codierassistenten erzeugen Code-Entwürfe und Gerüste deutlich schneller; Menschen verbringen ihre Zeit nun stärker bei Fachkonzept, Sicherheitsprüfung, Tests und Abnahme.',
        businessImpact:
          'Verändert Verhandlungen mit IT-Dienstleistern und Budgetplanung: Reine Coding-Personentage sinken, Investitionen in Evals, QA und Architektur steigen.',
      },
    ],
    blueprint: {
      title: 'Portfolio- & SDLC-Entscheidungsbogen (Wave 1)',
      filename: 'portfolio_decision_record.json',
      format: 'json',
      subtitle: 'Kompakte Freigabe-Schablone vor Budget-Commit und Agentur-Beauftragung',
      code: `{
  "useCaseId": "UC-2026-04-claims-to-erp",
  "problemType": "unstructured_text_to_process",
  "deliveryMode": "orchestrate",
  "alternativeChecked": {
    "saasBuyOption": "no_fit_for_legacy_erp",
    "predictiveMlOption": "not_applicable_free_text"
  },
  "baselineAndRisk": {
    "hoursSavedPerMonth": 600,
    "dataReadinessScore": 4,
    "errorCostLevel": 2,
    "waveDecision": "wave_1"
  },
  "sdlcAssumptions": {
    "agenticCodingUsed": true,
    "qaSecurityEvalSharePct": 40,
    "modelLayerSwappable": true
  }
}`,
      annotations: [
        {
          label: 'deliveryMode & alternativeChecked',
          explanation:
            'Belegt ausdrücklich, dass Buy und klassisches Predictive ML vor einer Eigen-Orchestrierung geprüft und begründet verworfen wurden.',
        },
        {
          label: 'baselineAndRisk',
          explanation:
            'Verknüpft echten Zeithebel (600 h/Monat) mit Datenreife und Fehlerkosten, bevor Budget für Wave 1 freigegeben wird.',
        },
        {
          label: 'agenticCodingUsed & qaSecurityEvalSharePct',
          explanation:
            'Berücksichtigt schnellere Code-Erstellung ehrlich im Angebot und reserviert 40 % des Aufwands für QA, Security und Evals.',
        },
        {
          label: 'modelLayerSwappable',
          explanation:
            'Garantiert saubere API-Grenzen, damit ein späterer Modell- oder Anbieterwechsel keinen Neubau des Kernsystems erzwingt.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Warum scheiden „Buy“ oder klassisches Predictive ML hier aus — was genau rechtfertigt eine eigene Orchestrierung oder Eigenentwicklung?',
        goodAnswer:
          'Standard-SaaS bildet unsere Kern-ERP-Regeln nicht ab; wegen freier Texte scheidet reines Predictive ML aus, also orchestrieren wir austauschbare APIs.',
        redFlag:
          '„Wir wollen hier einfach volle Flexibilität behalten und unser eigenes KI-Fundament aufbauen.“',
      },
      {
        question:
          'Wie verändert Agentic Coding Ihre Aufwandsschätzung — wie hoch ist der Anteil für Coding versus Fachkonzept, QA, Security-Checks und Wartbarkeit?',
        goodAnswer:
          'Reines Coding schrumpft spürbar; dafür kalkulieren wir transparent Zeit für klare Schnittstellen, automatisierte Eval-Tests, Code-Reviews und Betriebshandbuch.',
        redFlag:
          '„Wir kalkulieren weiterhin traditionelle 120 Coding-Personentage — und Tests macht die KI praktisch umsonst mit.“',
      },
      {
        question:
          'Welche Datenreife und Fehlerkosten liegen vor — und welche Kriterien zwingen diesen Fall bewusst auf defer?',
        goodAnswer:
          'Klare Baseline in Stunden/Euro, definierte Datenquellen und harte Stopp-Regel für Hochrisiko-Fälle (z. B. HR-Entscheidungen) ohne reife Datenbasis.',
        redFlag:
          '„Wir starten jetzt einfach mal einen kleinen Piloten und definieren den Business Case nach den ersten Demos.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Portfolio, Lieferform & Agentic Coding',
      description:
        'Prüfe in drei Budget- und Strategiegesprächen deine Verhandlungssicherheit auf Augenhöhe.',
      scenarios: [
        {
          id: 'W1-DLG-1',
          speakerRole: 'Bereichsleiter IT-Innovation',
          statement:
            '„Für echte technologische Unabhängigkeit sollten wir 900.000 EUR einplanen und ein eigenes kleines Basis-LLM von Grund auf für unsere internen Memos trainieren.“',
          options: [
            {
              id: 'a',
              label: 'Zustimmen, weil eigene Modellgewichte automatisch den höchsten Wettbewerbsvorteil sichern.',
              rationale:
                'Interne Memos differenzieren das Geschäft kaum; Wartung, Training und Qualitätsrückstand gegenüber fertigen Modellen vernichten das Budget.',
            },
            {
              id: 'b',
              label: 'Auf 450.000 EUR halbieren und den Umfang des eigenen Basismodells etwas verkleinern.',
              rationale:
                'Auch ein halbes eigenes Basismodell ist für Standard-Textprozesse fast immer eine Fehlinvestition.',
            },
            {
              id: 'c',
              label:
                'Stoppen und auf Buy oder Orchestrate mit austauschbarer Modellschicht (Cloud oder gehostetes Open-Weight-Modell) umschwenken.',
              rationale:
                'Sichert sofortige Souveränität über Daten und API-Grenzen zu einem Bruchteil von Kosten und Risiko.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'W1-DLG-2',
          speakerRole: 'Geschäftsführer Entwicklungsdienstleister',
          statement:
            '„Unsere Teams entwickeln natürlich hochproduktiv mit Agentic Coding — bei der Festpreis-Schätzung bleiben wir wegen der hohen Qualität aber beim klassischen 100-PT-Coding-Ansatz, QA machen wir am Ende schlank mit.“',
          options: [
            {
              id: 'a',
              label: 'Den alten Satz akzeptieren, da Agentic Coding vor allem die Marge des Anbieters schützen sollte.',
              rationale:
                'Verschenkt Verhandlungsspielraum und lässt gleichzeitig das größte Risiko — zu wenig QA und Review — unbesetzt.',
            },
            {
              id: 'b',
              label:
                'Nachhaken und umschichten: Schnellere Code-Erstellung muss sich im Build-Aufwand zeigen — freiwerdendes Budget gezielt in Spezifikation, Evals, Security und Code-Review verankern.',
              rationale:
                'Realistische moderne SDLC-Steuerung: weniger Tippzeit zahlen, deutlich mehr Qualitäts- und Sicherheitsnachweis einfordern.',
            },
            {
              id: 'c',
              label: 'Den Preis pauschal um 80 % kürzen, weil KI-Tools praktisch die ganze Arbeit allein erledigen.',
              rationale:
                'Unfair und gefährlich: Schneller Rohcode ohne gründliche Architektur, Tests und Integration führt direkt zu teuren Produktionsschäden.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'W1-DLG-3',
          speakerRole: 'Leitung CRM & Bestandskunden',
          statement:
            '„Unsere 10 Millionen sauberen SQL-Zeilen sollen künftig von einem großen Sprachmodell gelesen werden, um das Abwanderungsrisiko je Kunde vorherzusagen.“',
          options: [
            {
              id: 'a',
              label:
                'Auf klassisches Predictive ML umlenken — strukturierte Tabellenprognosen sind dort erheblich günstiger, schneller und besser kalibriert.',
              rationale:
                'Perfektes Beispiel für disziplinierte Modellwahl vor Projektstart.',
            },
            {
              id: 'b',
              label: 'Ein besonders großes Kontextfenster buchen, damit alle 10 Millionen Zeilen hineinpassen.',
              rationale:
                'Technisch ungeeignet, extrem teuer und liefert schlechte Wahrscheinlichkeiten.',
            },
            {
              id: 'c',
              label: 'Den Vorschlag annehmen, wenn ein LLM-as-a-Judge die Prognosen nachträglich plausibilisiert.',
              rationale:
                'Fügt noch mehr Kosten und Verzerrung auf eine bereits falsch gewählte Architektur hinzu.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'w1-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Betont das Prinzip der Verhältnismäßigkeit: keine unnötige Agenten-Komplexität, wenn ein einfacher Workflow oder Standard-Tool genügt.',
        keyTakeaway:
          'Erst Engpass und Erfolgsmaßstab klären, dann die einfachste tragfähige Integrationsstufe wählen.',
      },
      {
        id: 'w1-ai-system-design',
        title: 'AI System Design — Step-by-Step Guide',
        authorsOrOrg: 'Amit Shekhar (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md',
        relevance:
          'Strukturiert den Entwurf produktiver KI-Systeme in klare Schritte von Anforderungen und AI Objective bis Deployment, Caching und Cost Optimization.',
        keyTakeaway:
          'KI-Systemdesign umfasst neben Modellen auch Latenz, Token-Ökonomie, Nicht-Determinismus und Kostenlimits je Anfrage.',
      },
      {
        id: 'w1-enterprise-ref-arch',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu, Qinghua Lu',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Technologieneutrale Referenzarchitektur mit zehn klar abgegrenzten Verantwortlichkeiten für die Integration agentischer KI in Bestandssoftware.',
        keyTakeaway:
          'Stabile Grenzen zwischen Orchestrierung, Daten, Autorisierung und Policies ermöglichen austauschbare Modelle ohne Umbau des Kernsystems.',
      },
    ],
  },
  {
    moduleId: 'W3',
    architectureSummary:
      'Ohne systematische Tests (Evals) basiert jedes KI-Update auf Bauchgefühl („Vibe-Checking“). Grundlage ist ein kuratiertes Golden Dataset aus realen Standard-, Grenz- und Fehlerfällen, das automatisch gegen ein CI-Eval-Gate läuft und kaputte Änderungen noch vor dem Livegang blockiert. Weil Einzeltreffer im Büroalltag nicht genügen, unterscheidet die Praxis sauber zwischen pass@k (mindestens ein Glückstreffer in k Versuchen) und pass^k (in allen k Versuchen verlässlich richtig). Wo ein zweites Sprachmodell als Richter bewertet (LLM-as-a-Judge), müssen systematische Verzerrungen wie Längen-, Positions- und Eigenbevorzugungs-Bias gegen menschliche Urteile kalibriert werden.',
    mustKnowTakeaways: [
      'Die 90-%-Accuracy-Falle: Ein günstiges Modell mit 90 % Trefferquote und 1 teurem False Negative (2.500 EUR) schlägt das Budget härter als ein sicheres Modell mit 80 % Quote und 2 harmlosen Fehlalarmen (30 EUR).',
      'Starte pragmatisch mit 20–50 echten Fällen im Golden Dataset — und wandle jeden realen Produktionsfehler sofort in einen neuen Testfall um.',
      'Frage immer nach pass^k, niemals nur nach pass@k: Im Geschäftsprozess zählt Verlässlichkeit bei jedem Lauf, nicht ob es einmal in fünf Versuchen geklappt hat.',
      'LLM-as-a-Judge hat bekannte Vorurteile: Er bevorzugt oft längere Antworten (Längen-Bias), die erste Position (Positions-Bias) und Texte aus der eigenen Modellfamilie.',
    ],
    devTranslations: [
      {
        devSays: '„Unsere Benchmark zeigt 95 % pass@5 — pass^5 messen wir noch nicht.“',
        plainMeaning:
          'pass@k fragt: Klappt es mindestens einmal in k Versuchen? pass^k fragt: Klappt es zuverlässig bei allen k Versuchen in Folge?',
        businessImpact:
          'Für Coding-Ideen mag pass@5 reichen; im Rechnungseingang oder Kundenservice zählt pass^k — sonst versagt jeder dritte oder vierte echte Auftrag.',
      },
      {
        devSays: '„Das Golden Dataset ist unsere Regressions-Basis.“',
        plainMeaning:
          'Eine fest versionierte Sammlung realer Alltags-, Rand- und bekannter Fehlerfälle inklusive der vom Fachbereich bestätigten Musterlösung.',
        businessImpact:
          'Verwandelt subjektive Meinungsstreits nach einem Modell-Update in objektive Zahlen — und sichert Unternehmenswissen dauerhaft bei Anbieterwechseln.',
      },
      {
        devSays: '„Der LLM-as-a-Judge hat Längen- und Positions-Bias.“',
        plainMeaning:
          'Wenn ein Sprachmodell zwei Antworten vergleicht, vergibt es oft bessere Noten an die längere Antwort oder schlicht an Antwort A statt B.',
        businessImpact:
          'Ohne Vertauschen der Reihenfolge und Abgleich mit menschlichen Stichproben misst das Dashboard geschönte Scheinqualität statt echten Nutzens.',
      },
      {
        devSays: '„Jeder Prompt-Change läuft über das CI-Eval-Gate.“',
        plainMeaning:
          'Automatische Qualitäts-Schranke vor jedem Deployment: Fällt die Quote oder steigen die gewichteten Fehlerkosten über das Limit, stoppt die Auslieferung automatisch.',
        businessImpact:
          'Schützt vor stillen Verschlechterungen, wenn Entwickler einen Prompt anpassen oder der KI-Anbieter heimlich das Modell aktualisiert.',
      },
    ],
    blueprint: {
      title: 'CI-Eval-Gate & Fehlerkosten-Richtlinie',
      filename: 'ci_eval_gate_policy.json',
      format: 'json',
      subtitle: 'Automatische Release-Bremse anhand von Golden Dataset, pass^k, Euro-Risiko und Judge-Bias-Check',
      code: `{
  "gateName": "certificate_check_release_gate",
  "blockDeployOnFail": true,
  "goldenDataset": {
    "version": "2026.12",
    "caseCount": 50,
    "addEveryProdIncident": true
  },
  "costMatrix": {
    "falsePositiveEur": 15,
    "falseNegativeEur": 2500,
    "maxAvgCostPerCaseEur": 10
  },
  "reliabilityMetric": {
    "metric": "pass^5",
    "minScore": 0.9
  },
  "judgeCalibration": {
    "swapABPositions": true,
    "penalizeVerbosity": true,
    "minHumanAgreement": 0.85
  }
}`,
      annotations: [
        {
          label: 'goldenDataset',
          explanation:
            '50 versionierte Echtfälle als gemeinsamer Maßstab — jeder reale Betriebsfehler wächst automatisch als dauerhafter Schutztest hinein.',
        },
        {
          label: 'costMatrix',
          explanation:
            'Bewertet Fehlalarme (15 EUR) und übersehene Risiken (2.500 EUR) realistisch statt blinder Einheits-Accuracy; über 10 EUR Schnitt wird blockiert.',
        },
        {
          label: 'reliabilityMetric',
          explanation:
            'Verlangt pass^5 >= 0,90 — gemessen wird Konstanz über wiederholte Durchläufe, nicht ein einmaliger Zufallstreffer.',
        },
        {
          label: 'judgeCalibration',
          explanation:
            'Entschärft Positions- und Längen-Bias des LLM-Richters und fordert mindestens 85 % Übereinstimmung mit menschlichen Fachprüfern.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Weisen Ihre Kennzahlen pass^k (Wiederholungs-Konstanz) oder nur pass@k aus — und wie viele reale Fälle stecken im Golden Dataset?',
        goodAnswer:
          'Wir starten mit 30–50 echten Fällen aus dem Betrieb (inkl. Grenzfällen) und berichten ausdrücklich pass^k neben den Fehlertypen.',
        redFlag:
          '„Bei fünf Versuchen hat es in 96 % der Testfragen mindestens einmal funktioniert — das basiert auf generierten Beispielfragen.“',
      },
      {
        question:
          'Wie gewichten Sie übersehene Risiken (False Negatives) gegenüber harmlosen Fehlalarmen (False Positives) im Release-Gate?',
        goodAnswer:
          'Wir hinterlegen echte Geschäftskosten je Fehlerart (z. B. 15 EUR vs. 2.500 EUR) und blockieren Releases am Durchschnittskosten-Limit statt an pauschaler Accuracy.',
        redFlag:
          '„Modell B hat 90 % Accuracy statt 80 %, also schalten wir es heute Abend frei.“',
      },
      {
        question:
          'Wie sichern Sie Ihren LLM-as-a-Judge gegen Längen- und Positions-Bias ab — und läuft das CI-Eval-Gate blockierend vor jedem Livegang?',
        goodAnswer:
          'A/B-Reihenfolge wird getauscht, klare Rubriken begrenzen Ausschweifungen, 85 % Übereinstimmung mit Menschen wird geprüft und rote Gates stoppen das Deployment.',
        redFlag:
          '„Wir lassen einfach dasselbe Modell die eigene Antwort von 1 bis 10 benoten — das geht schnell.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Evals, pass^k & Judge-Bias',
      description:
        'Entlarve in drei Review-Terminen geschönte Benchmark-Zahlen und fordere belastbare Release-Gates.',
      scenarios: [
        {
          id: 'W3-DLG-1',
          speakerRole: 'Anbieter-Demo-Team',
          statement:
            '„Unser Agent erreicht starke 95 % pass@5 auf öffentlichen Branchenfragen — Sie können also direkt ohne eigenes Testset produktiv starten.“',
          options: [
            {
              id: 'a',
              label:
                'Aufklären und kontern: pass@5 zeigt nur Einmal-Glück. Gefordert sind ein eigenes Golden Dataset (20–50 Echtfälle) und pass^k als Konstanzmaß vor Go-Live.',
              rationale:
                'Öffentliche Benchmarks sagen wenig über eure realen PDFs aus — und im Tagesgeschäft hat kein Kunde Zeit für fünf Versuche.',
            },
            {
              id: 'b',
              label: 'Nur fragen, ob man den Wert noch bis auf 98 % pass@10 hochtreiben kann.',
              rationale:
                'Mehr erlaubte Versuche (k=10) lassen selbst ein unzuverlässiges System künstlich glänzen.',
            },
            {
              id: 'c',
              label: 'Sofort starten und die Qualität erst über Kundenbeschwerden im ersten Quartal einsammeln.',
              rationale:
                'Verwandelt echte Kunden in unfreiwillige Beta-Tester mit Reputations- und Haftungsrisiko.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'W3-DLG-2',
          speakerRole: 'Projektcontrolling',
          statement:
            '„Das günstige Kleinmodell hat 90 % Accuracy statt 80 % beim großen Modell — lassen Sie uns wechseln und API-Geld sparen.“',
          options: [
            {
              id: 'a',
              label: 'Sofort wechseln, denn 10 Prozentpunkte mehr Accuracy sind betriebswirtschaftlich eindeutig besser.',
              rationale:
                'Übersieht völlig die asymmetrischen Fehlerkosten zwischen False Positive und False Negative.',
            },
            {
              id: 'b',
              label: 'Immer pauschal das teuerste Modell am Markt buchen, unabhängig von Zahlen.',
              rationale:
                'Unwirtschaftlich — die Kostenmatrix auf realen Fällen muss entscheiden, nicht Bauchgefühl.',
            },
            {
              id: 'c',
              label:
                'Konfusionsmatrix prüfen: Wenn das Kleinmodell einen teuren False Negative (2.500 EUR) durchwinkt, schlägt es trotz 90 % Accuracy teurer durch als zwei 15-EUR-Fehlalarme.',
              rationale:
                'Entlarvt die klassische Accuracy-Falle und verknüpft KI-Steuerung direkt mit Euro-Risiken.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'W3-DLG-3',
          speakerRole: 'QA-Entwickler',
          statement:
            '„Unser automatischer LLM-as-a-Judge bewertet die neuen, doppelt so langen Antworten immer deutlich besser — ich würde das CI-Eval-Gate trotzdem weiter darauf vertrauen lassen.“',
          options: [
            {
              id: 'a',
              label: 'Durchwinken, weil ausführlichere Antworten für Kunden sicher stets hilfreicher sind.',
              rationale:
                'Falsch: Ausschweifung kostet mehr Tokens, versteckt Unsicherheiten und verzerrt das Messergebnis.',
            },
            {
              id: 'b',
              label:
                'Stoppen und auf Bias-Kontrolle bestehen: Reihenfolge tauschen (Positions-Bias), kurze Fakten-Rubrik erzwingen (Längen-Bias) und gegen menschliche Urteile kalibrieren.',
              rationale:
                'Sorgt dafür, dass das CI-Eval-Gate echte Fachqualität belohnt statt bloßer Textlänge.',
            },
            {
              id: 'c',
              label: 'Das CI-Eval-Gate ganz abschalten und Änderungen wieder nach Gefühl freigeben.',
              rationale:
                'Verliert jeden Schutz vor stillen Prompt- und Modell-Regressionen.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 'w3-anthropic-evals',
        title: 'Demystifying Evals for AI Agents',
        authorsOrOrg: 'Anthropic (Grace, Hadfield, Olivares et al.)',
        year: '2026',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        relevance:
          'Praxisleitfaden für Eval-Suites mit 20–50 realen Startfällen, Trennung von Code- vs. Model-Gradern und laufender Regressionsprüfung.',
        keyTakeaway:
          'Jeder Produktionsfehler sollte sofort als neuer Regressions-Testfall ins Golden Dataset wandern.',
      },
      {
        id: 'w3-llm-judge',
        title: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena',
        authorsOrOrg: 'Zheng et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2306.05685',
        relevance:
          'Grundlagenstudie zu LLM-as-a-Judge inkl. empirischer Messung von Position-, Verbosity- und Self-Enhancement-Bias.',
        keyTakeaway:
          'LLM-Richter skalieren nah an menschlicher Übereinstimmung, müssen aber gegen systematische Verzerrungen kalibriert werden.',
      },
      {
        id: 'w3-promptfoo',
        title: 'promptfoo — Open-Source LLM Eval & Red-Teaming Framework',
        authorsOrOrg: 'Promptfoo (inzwischen Teil von OpenAI, MIT-lizenziert)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/promptfoo/promptfoo',
        relevance:
          'Verbreitetes Open-Source-Werkzeug (MIT-lizenziert, seit 2026 Teil von OpenAI) zur deklarativen Ausführung von Golden Datasets, Assertions und Modellvergleichen in CI/CD.',
        keyTakeaway:
          'Automatisierte Eval-Läufe in CI/CD stoppen stille Prompt-Regressionen vor dem Deployment — Vendor-Neutralität bleibt dank MIT-Lizenz und alternativer Runner gewahrt.',
      },
      {
        id: 'w3-few-shot-graders',
        title: 'Language Models are Few-Shot Graders',
        authorsOrOrg: 'Chenyan Zhao, Mariana Silva, Seth Poulsen',
        year: '2025',
        kind: 'paper',
        url: 'https://arxiv.org/html/2502.13337v1',
        relevance:
          'Untersucht, wie explizite Bewertungsrubriken und wenige kalibrierte Ankerbeispiele (Few-Shot) die Güte automatisierter LLM-Bewertungen steigern.',
        keyTakeaway:
          'Konkrete Rubriken und Randfall-Beispiele stabilisieren LLM-Gradings spürbar gegenüber vagen Bewertungs-Prompts.',
      },
    ],
  },
  {
    moduleId: 'W2',
    architectureSummary:
      'Wirksame menschliche Aufsicht (EU AI Act Art. 14) scheitert, wenn Fachkräfte unter Zeitdruck hunderte KI-Vorschläge nur noch durchwinken. Psychologische Studien belegen zwei typische Denkfehler: Automation Bias (überhöhtes Vertrauen in überzeugend klingende KI-Fehler) und Anchoring Effect (starke Fixierung auf den zuerst eingeblendeten KI-Vorschlag). Tragfähige Prozesse trennen deshalb risikobasiert zwischen Human-in-the-Loop (HITL: Mensch entscheidet vorher aktiv mit Originalbeleg, ohne Vorauswahl) und Human-on-the-Loop (HOTL: Automatik bei klaren Kleinbeträgen plus blinde Stichproben und Durchwink-Monitoring), gesteuert über empirisch geprüfte Konfidenzwerte (Confidence Calibration).',
    mustKnowTakeaways: [
      'EU AI Act Art. 14 verlangt wirksame Aufsicht inkl. Schutz vor Automation Bias — pauschales „Alle Fälle schnell abklicken“ gilt regulatorisch als Alibi-HITL.',
      'Aktuelle KI-Forschung (Rosbach et al. 2026) belegt rund 7 % Automation-Bias-Quote und deutlich stärkeres Anchoring auf KI-Vorschläge unter Zeitdruck.',
      'Eine vom LLM selbst formulierte Prozentzahl („Ich bin 95 % sicher“) ist meist schlecht kalibriert — Schwellenwerte brauchen echte Trefferquoten aus dem Testset.',
      'Prüfzeit-Monitoring (z. B. Alarm unter 8 s Median-Bearbeitungszeit) erkennt Durchwink-Müdigkeit, bevor systematische Fehler unbemerkt durchrutschen.',
    ],
    devTranslations: [
      {
        devSays: '„Unsere UI muss aktiv gegen Automation Bias absichern.“',
        plainMeaning:
          'Menschen neigen dazu, häufig richtige KI-Vorschläge reflexartig zu übernehmen und seltene, aber teure Fehler zu übersehen — Schulungsappelle allein helfen dagegen kaum.',
        businessImpact:
          'Vorausgewählte „Genehmigen“-Häkchen und fehlende Belegansicht machen die menschliche Kontrolle rechtlich und fachlich wertlos.',
      },
      {
        devSays: '„Wir dämpfen den Anchoring Effect durch Blind-First-Anzeige.“',
        plainMeaning:
          'Der erste gesehene KI-Vorschlag wirkt wie ein Anker, der das eigene Urteil verzerrt; deshalb zeigt eine gute Oberfläche zuerst den Originalbeleg.',
        businessImpact:
          'Verbessert die echte Fehlererkennung bei heiklen Freigaben (z. B. Schadensfälle, Medizin, Kredit, Recht) spürbar.',
      },
      {
        devSays: '„Statt 100 % HITL fahren wir eine Triage aus HITL und HOTL.“',
        plainMeaning:
          'HITL heißt: Der Mensch prüft und entscheidet vorab. HOTL heißt: Risikoarme Routine läuft automatisch, der Mensch überwacht über Dashboards und Stichproben.',
        businessImpact:
          'Schützt Prüfende vor Abstumpfung an 12-EUR-Routinefällen und lenkt ihre Aufmerksamkeit genau auf hohe Beträge, Rechtsbegriffe und Stichproben.',
      },
      {
        devSays: '„Ohne Confidence Calibration ist der Score nicht steuerungsfähig.“',
        plainMeaning:
          'Kalibriert heißt: Wenn das System „90 % sicher“ meldet, liegt es im historischen Testset auch wirklich in ~9 von 10 Fällen richtig.',
        businessImpact:
          'Unkalibrierte KI-Prozentzahlen wiegen Fachbereiche in falscher Sicherheit und lassen Eskalationsgrenzen komplett wirkungslos werden.',
      },
    ],
    blueprint: {
      title: 'EU-AI-Act-konforme Human-Oversight-Steuerung',
      filename: 'human_oversight_policy.json',
      format: 'json',
      subtitle: 'Risikobasierte HITL/HOTL-Weiche, blinde Stichproben und Schutz vor Durchwink-Müdigkeit',
      code: `{
  "policy": "eu_ai_act_art14_oversight",
  "hitlEscalationTriggers": {
    "minImpactEur": 100,
    "belowCalibratedConfidence": 0.85,
    "legalKeywords": ["anwalt", "betrug", "dsgvo", "klage"]
  },
  "hotlRoutineLane": {
    "auditSampleRatePct": 5,
    "auditRequireManualEvidence": true
  },
  "uiSafeguards": {
    "preApprovedCheckboxes": false,
    "showSourceEvidenceFirst": true,
    "oneClickStopRightEnabled": true
  },
  "rubberStampAlert": {
    "minMedianReviewSeconds": 8
  }
}`,
      annotations: [
        {
          label: 'hitlEscalationTriggers',
          explanation:
            'Zwingt Fälle ab 100 EUR, unter 85 % kalibrierter Sicherheit oder mit rechtlichen Warnsignalen vorab in die menschliche Prüfung.',
        },
        {
          label: 'hotlRoutineLane',
          explanation:
            'Entlastet Teams von risikoarmen Routinefällen, prüft aber laufend 5 % blinde Zufallsstichproben gegen schleichende Blindheit.',
        },
        {
          label: 'uiSafeguards',
          explanation:
            'Verbietet vorausgewählte Häkchen, zeigt Belege vor der Empfehlung (gegen Anchoring) und garantiert ein klares Stopp-Recht.',
        },
        {
          label: 'rubberStampAlert',
          explanation:
            'Schlägt Alarm, sobald ein Team im Median unter 8 Sekunden pro Fall klickt — ein klares Frühwarnzeichen für Automation Bias.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Ist die angezeigte Konfidenz empirisch kalibriert (gemessen am Testset) — oder gibt das Sprachmodell einfach selbst eine Prozentzahl aus?',
        goodAnswer:
          'Wir kalibrieren den Score regelmäßig gegen echte Testset-Trefferquoten und dokumentieren die Zuverlässigkeit je Vertrauensstufe.',
        redFlag:
          '„Wir bitten das LLM im Prompt, einfach von 0 bis 100 anzugeben, wie sicher es sich fühlt.“',
      },
      {
        question:
          'Wie verhindert Ihre Benutzeroberfläche ganz konkret Automation Bias und Anchoring Effect im Alltagsdruck?',
        goodAnswer:
          'Keine Vorauswahl-Häkchen, Originalbeleg neben bzw. vor der Empfehlung, klare Begründungspflicht bei Abweichung und echte Stopp-Buttons.',
        redFlag:
          '„Unsere Prüfenden haben eine Einweisung bekommen — sie müssen einfach gründlich aufpassen.“',
      },
      {
        question:
          'Welche Fälle laufen über HOTL automatisch, wie groß sind Ihre Audit-Stichproben — und wie messen Sie Durchwink-Zeiten?',
        goodAnswer:
          'Risikogrenzen trennen HITL von HOTL; 5 % Stichproben laufen blind durch, und ein Median-Zeit-Alert erkennt vorschnelles Abklicken sofort.',
        redFlag:
          '„Jeder einzelne Fall geht zur Sicherheit über den Schreibtisch eines Menschen, egal ob 12 EUR oder 5.000 EUR.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Human Oversight & Biases',
      description:
        'Prüfe in drei Governance-Gesprächen, wie du wirksame Aufsicht statt Alibi-Kontrolle durchsetzt.',
      scenarios: [
        {
          id: 'W2-DLG-1',
          speakerRole: 'Product Owner',
          statement:
            '„Damit das Team 120 Erstattungen pro Stunde schafft, setzen wir die Freigabe-Checkbox einfach auf vorausgewählt — der Prüfer muss nur noch Enter drücken.“',
          options: [
            {
              id: 'a',
              label: 'Übernehmen, solange im Protokoll der Name des Mitarbeiters als Freigeber gespeichert wird.',
              rationale:
                'Schafft reine Sündenbock-Haftung (Alibi-HITL) ohne echte Prüfleistung und verletzt Art. 14 EU AI Act.',
            },
            {
              id: 'b',
              label:
                'Ablehnen: Vorauswahl züchtet Automation Bias. Risikoarme Kleinfälle ehrlich in HOTL (+ Stichprobe) auslagern, echte HITL-Fälle ohne Vorauswahl und mit Originalbeleg prüfen.',
              rationale:
                'Schafft gleichzeitig Tempo bei Routinefällen und echte Aufmerksamkeit bei echten Risiken.',
            },
            {
              id: 'c',
              label: 'Stattdessen eine zweite Schulung zum Thema „Aufmerksames Lesen“ ansetzen.',
              rationale:
                'Forschung seit Parasuraman & Manzey zeigt klar: Appelle allein heben Automation Bias unter Zeitdruck nicht auf.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'W2-DLG-2',
          speakerRole: 'Vertriebsingenieur (Anbieter)',
          statement:
            '„Unser Modell schreibt in jede Antwort ‚Konfidenz: 97 %‘ — damit können Sie menschliche Prüfungen praktisch komplett einsparen.“',
          options: [
            {
              id: 'a',
              label: 'Direkt auf 100 % Dunkelverarbeitung umstellen, weil 97 % über jeder üblichen Schwelle liegt.',
              rationale:
                'Selbst zugeschriebene Prozentzahlen großer Sprachmodelle sind oft massiv überoptimistisch und irreführend.',
            },
            {
              id: 'b',
              label: 'Die Schwelle einfach von 85 % auf 98 % anheben und weiter unkalibrierte Selbstangaben nutzen.',
              rationale:
                'Eine verschobene Zahl auf unkalibrierter Skala liefert weiterhin keine verlässliche Risikosteuerung.',
            },
            {
              id: 'c',
              label:
                'Nachweis zur Confidence Calibration verlangen: Stimmen behauptete 97 % auf einem echten Testset wirklich in 97 von 100 Fällen — inkl. Risikogrenzen in Euro?',
              rationale:
                'Stellt die einzig belastbare Frage vor jeder Teil-Automatisierung.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'W2-DLG-3',
          speakerRole: 'Compliance-Abteilung',
          statement:
            '„Zur Sicherheit nach EU AI Act wollen wir 100 % aller Erstattungen — auch 12-EUR-Kulanzfälle — verpflichtend durch Menschen einzeln prüfen lassen.“',
          options: [
            {
              id: 'a',
              label:
                'Risikobasierte Triage vorschlagen: HOTL mit 5 % blinder Stichprobe für klare Kleinfälle, striktes HITL (Beleg zuerst, keine Vorauswahl, Zeit-Monitoring) für hohe Beträge und Risiken.',
              rationale:
                'Verhindert Durchwink-Müdigkeit und erfüllt Art. 14 wirksam statt nur auf dem Papier.',
            },
            {
              id: 'b',
              label: 'Zustimmen, obwohl das Team rechnerisch nur 5 Sekunden pro Fall Zeit hätte.',
              rationale:
                '5 Sekunden pro Vorgang provozieren garantiert Durchwinken und unterhöhlen genau die geforderte Aufsicht.',
            },
            {
              id: 'c',
              label: 'Compliance komplett ignorieren, weil die Beträge im Mittel niedrig sind.',
              rationale:
                'Ignoriert Ausreißer, Rechtsfälle und gesetzliche Pflichten — inakzeptables Unternehmensrisiko.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'w2-parasuraman-manzey',
        title: 'Complacency and Bias in Human Use of Automation: An Attentional Integration',
        authorsOrOrg: 'Raja Parasuraman, Dietrich H. Manzey',
        year: '2010',
        kind: 'paper',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21077562/',
        relevance:
          'Standardreferenz für Automation Bias und Complacency — zeigt, dass auch Expertinnen fehlerhafte Empfehlungen übersehen, wenn Appelle allein stehen.',
        keyTakeaway:
          'Schulungen allein beseitigen Automation Bias nicht; Entlastung an Routinefällen und gezielte Prüf-Reibung müssen im Systemdesign stecken.',
      },
      {
        id: 'w2-rosbach-2026',
        title: 'Stuck on Suggestions: Automation Bias, the Anchoring Effect, and the Factors That Shape Them in Computational Pathology',
        authorsOrOrg: 'Rosbach et al.',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2603.11821',
        relevance:
          'Empirische KI-Studie (n=28 Fachleute) zu 7 % Automation-Bias-Quote und stärkerem Anchoring auf KI-Vorschläge unter Zeitdruck.',
        keyTakeaway:
          'Zeitdruck verschärft die Abhängigkeit von KI-Vorschlägen — erst eigene Prüfung bzw. klare Beleg-Sicht senkt den Ankereffekt.',
      },
      {
        id: 'w2-eu-ai-act',
        title: 'Verordnung (EU) 2024/1689 (EU AI Act, konsolidiert Digital Omnibus 27.07.2026)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2026',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
        relevance:
          'Verankert in Art. 14 verbindliche Anforderungen an wirksame menschliche Aufsicht (Human Oversight) inkl. Schutz vor Automation Bias (Anhang-III-Anwendungsstart per Digital Omnibus: 02.12.2027).',
        keyTakeaway:
          'Alibi-HITL genügt regulatorisch nicht: Prüfende benötigen Kontext, Zeit, Eingriffsmöglichkeit und klare Stopp-Rechte.',
      },
    ],
  },
];
