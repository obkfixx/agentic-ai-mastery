import type { ModuleDeepDive } from '../../types.js';

export const TIER_1_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'F1',
    architectureSummary:
      'Hängt man mehrere unkontrollierte KI-Schritte hintereinander, brechen die Trefferquoten nicht linear, sondern exponentiell ein: Die Gesamtzuverlässigkeit ist das Produkt aller Einzelschritte (pⁿ). Selbst starke 94–95 % pro Schritt sacken in einer 8- bis 10-stufigen Kette auf rund 60 % End-to-End-Erfolg ab. Der stärkste Architekturhebel liegt deshalb im Kürzen von n: Alles Regelbare wandert in deterministische Validierung (Guard-Code), während gezielte Retry-Logik mit hartem Limit oder Self-Consistency (Mehrheitsentscheid) nur auf einzelne, besonders wertvolle Entscheidungen angewendet wird.',
    mustKnowTakeaways: [
      'Fehlerketten-Realität: 10 KI-Schritte à 95 % ergeben nur ~59,9 % Gesamtquote (0,95¹⁰) — 4 von 10 Vorgängen scheitern still.',
      'Der größte Hebel ist Verkürzen statt Nachbessern: 2 KI-Schritte à 98 % mit festem Prüfcode dazwischen erreichen ~96,0 %.',
      'Self-Consistency (z. B. 3 parallele Läufe, Mehrheitsentscheid) hebt zwar einzelne Schritte spürbar an, verdreifacht aber sofort Token-Kosten und Latenz.',
      'Jede Retry-Logik braucht eine harte Obergrenze (z. B. max. 2 Versuche) und eine sichtbare Eskalations-Queue statt endloser Selbstkorrektur-Schleifen.',
    ],
    devTranslations: [
      {
        devSays: '„Unsere Fehlerkette skaliert multiplikativ mit p^n.“',
        plainMeaning:
          'Wenn ein Vorgang durch acht unabhängige KI-Aufrufe läuft, müssen alle acht gleichzeitig richtig sein — ein einziger Patzer verdirbt das Endergebnis.',
        businessImpact:
          '„95 % Genauigkeit pro Schritt“ klingt im Sales-Pitch stark, bedeutet in einer 10-Schritt-Kette aber 40 % Fehlerquote im Alltag.',
      },
      {
        devSays: '„Wir ziehen deterministische Validierung / Guard-Code zwischen die Stages.“',
        plainMeaning:
          'Zwischen zwei KI-Aufrufen prüft klassischer Code hart Format, Pflichtfelder, Rechensummen und Plausibilität, bevor der nächste Schritt überhaupt startet.',
        businessImpact:
          'Stoppt Fehlerkaskaden sofort an der Entstehungsstelle und ersetzt unsichere LLM-Schritte durch nahezu 100-%-verlässlichen Programmcode.',
      },
      {
        devSays: '„Den heiklen Schritt sichern wir mit Self-Consistency und Retry-Logik ab.“',
        plainMeaning:
          'Self-Consistency fragt das Modell mehrfach unabhängig und nimmt die Mehrheit; Retry-Logik wiederholt einen fehlgeschlagenen Einzelaufruf streng begrenzt.',
        businessImpact:
          'Lohnt sich gezielt bei teuren Einzelentscheidungen (z. B. Risiko-Triage), darf aber nicht pauschal auf jeden Schritt gelegt werden, sonst explodiert die Rechnung.',
      },
    ],
    blueprint: {
      title: 'Resilienz- & Retry-Konfiguration einer 2-LLM-Kette',
      filename: 'resilient_chain_policy.json',
      format: 'json',
      subtitle: 'Hält die Fehlerkette kurz, legt Guard-Code dazwischen und begrenzt Voting-/Retry-Kosten',
      code: `{
  "pipeline": "claim_intake_resilient",
  "llmStepsCount": 2,
  "deterministicCodeStepsCount": 6,
  "stepGuards": {
    "afterExtraction": ["schema_check", "sum_check", "duplicate_check"],
    "afterDecision": ["policy_limit_check", "mandatory_citation_check"]
  },
  "retryPolicy": {
    "maxRetriesPerStep": 2,
    "onStillFailing": "route_to_human_exception_queue"
  },
  "selfConsistency": {
    "enabled": true,
    "onlyForStep": "high_impact_risk_classification",
    "samplesK": 3,
    "costMultiplierCap": 3.0
  }
}`,
      annotations: [
        {
          label: 'llmStepsCount vs. deterministicCodeStepsCount',
          explanation:
            'Drückt den Exponenten n gezielt von 8 auf 2 herunter — genau das treibt die End-to-End-Quote von ~61 % Richtung ~96 %.',
        },
        {
          label: 'stepGuards',
          explanation:
            'Harter Prüfcode zwischen den Phasen fängt falsche Zahlen, fehlende Belege und Dubletten ab, bevor sich ein Fehler fortpflanzt.',
        },
        {
          label: 'retryPolicy',
          explanation:
            'Maximal zwei Wiederholungen je Schritt verhindern unendliche Agenten-Schleifen und übergeben unlösbare Fälle sauber an Menschen.',
        },
        {
          label: 'selfConsistency',
          explanation:
            'Mehrheitsentscheid (k=3) ist ausdrücklich auf einen teuren Risikopunkt beschränkt, inklusive klarem Kostendeckel (3x).',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Wie viele probabilistische LLM-Schritte hängen in Ihrer Kette tatsächlich hintereinander — und wie hoch ist die gemessene End-to-End-Quote (nicht nur je Einzelschritt)?',
        goodAnswer:
          'Wir weisen sowohl die Einzelquote p als auch die reale Gesamtquote über alle n Schritte aus und haben alles Regelbare in Code gezogen.',
        redFlag:
          '„Jeder unserer acht Agenten liegt bei starken 95 % — das Gesamtsystem ist also praktisch auch bei 95 %.“',
      },
      {
        question:
          'Wo genau steht deterministischer Guard-Code zwischen den KI-Aufrufen?',
        goodAnswer:
          'Nach jeder Extraktion laufen automatische Schema-, Summen- und Plausibilitätsprüfungen, die fehlerhafte Pakete sofort stoppen.',
        redFlag:
          '„Ein zweites LLM prüft einfach, ob das erste LLM sauber gearbeitet hat.“',
      },
      {
        question:
          'Auf welche Einzelschritte wenden Sie Retries oder Self-Consistency an — und wie sind Kosten- sowie Schleifen-Limits gesetzt?',
        goodAnswer:
          'Maximal 2 Retries pro Schritt, Voting (k=3) nur für Hochrisiko-Weichen, danach harte Übergabe in die menschliche Ausnahme-Queue.',
        redFlag:
          '„Der Agent iteriert im Hintergrund so lange selbstständig weiter, bis er sich sicher fühlt.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Fehlerketten & Resilienz',
      description:
        'Prüfe, ob du die Fehlerketten-Falle im Projektgespräch sofort entlarvst und den richtigen Hebel setzt.',
      scenarios: [
        {
          id: 'F1-DLG-1',
          speakerRole: 'KI-Agentur-Vertreter',
          statement:
            '„Unsere neue 10-Schritt-Agentenkette ist extrem ausgereift: Jeder einzelne Schritt erreicht im Schnitt 95 % Genauigkeit!“',
          options: [
            {
              id: 'a',
              label: 'Beeindruckt abnicken und 95 % End-to-End-SLA direkt im Vertrag festhalten.',
              rationale:
                'Die Rechnung trügt: 0,95 hoch 10 ergibt nur knapp 60 % fehlerfreie Gesamtdurchläufe.',
            },
            {
              id: 'b',
              label: 'Nur verlangen, dass ein günstigeres Modell gewählt wird, um die Kosten pro Schritt zu halbieren.',
              rationale:
                'Ein schwächeres Modell senkt p meist weiter und verschlimmert die Gesamtausfallquote drastisch.',
            },
            {
              id: 'c',
              label:
                'Nachrechnen (0,95¹⁰ ≈ 60 %) und einfordern, die Kette auf wenige LLM-Schritte zu verkürzen und regelbare Schritte in festen Guard-Code auszulagern.',
              rationale:
                'Genau dieser Einwand spart Monate Nacharbeit und lenkt das Design sofort auf robuste Hybrid-Ketten.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'F1-DLG-2',
          speakerRole: 'ML-Engineer',
          statement:
            '„Um die Zuverlässigkeit hochzuziehen, würde ich bei jedem der sechs Pipeline-Schritte standardmäßig k=5 Self-Consistency-Voting einschalten.“',
          options: [
            {
              id: 'a',
              label:
                'Bremsen und gezielt fokussieren: Erst deterministische Schritte rausziehen (n senken) und Voting (z. B. k=3) nur auf den einen teuersten Entscheidungs-Schritt legen.',
              rationale:
                'Pauschales k=5 verfünffacht Token-Kosten und Latenz über die gesamte Strecke, statt das Architekturproblem an der Wurzel zu lösen.',
            },
            {
              id: 'b',
              label: 'Auf k=7 erhöhen, damit die Mehrheit noch stabiler ausfällt.',
              rationale:
                'Explodierende Stückkosten und Antwortzeiten bei gleichzeitig ungelöster Kettenlänge.',
            },
            {
              id: 'c',
              label: 'Self-Consistency grundsätzlich verbieten, weil Mehrfachaufrufe nie helfen.',
              rationale:
                'Stimmt nicht: Bei punktuellen, teuren Einzelentscheidungen ist Voting (k=3) ein bewährter Qualitätshebel.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'F1-DLG-3',
          speakerRole: 'Tech Lead',
          statement:
            '„Ich habe die Format- und Summenprüfung als normale Code-Funktionen statt als eigenen Prompt umgesetzt — seitdem laufen die Tests stabiler und wir sparen 30 % Tokens.“',
          options: [
            {
              id: 'a',
              label: 'Zurückbauen lassen, weil einheitliche KI-Prompts wartungsfreundlicher sein sollen.',
              rationale:
                'Falsch: Fester Code für feste Regeln ist berechenbarer, schneller, billiger und wesentlich leichter testbar.',
            },
            {
              id: 'b',
              label:
                'Ausdrücklich bestätigen und prüfen, ob die abgefangenen Fehler sauber in eine sichtbare Ausnahme-Queue mit klarem Retry-Limit laufen.',
              rationale:
                'Stärkt gute Ingenieurpraxis und schließt die letzte Lücke bei der operativen Fehlerbehandlung.',
            },
            {
              id: 'c',
              label: 'Zusätzlich noch einen weiteren LLM-Wächter hinter den Code schalten.',
              rationale:
                'Ein probabilistischer Wächter hinter einem exakten Code-Check bringt keinen Mehrwert, nur neue Fehlerquellen und Kosten.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 'f1-cot',
        title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
        authorsOrOrg: 'Wei et al.',
        year: '2022',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2201.11903',
        relevance:
          'Zeigt, wie explizite Zwischenschritte (Reasoning) die Einzel-Zuverlässigkeit p bei komplexen Denkaufgaben gegenüber direktem Raten steigern.',
        keyTakeaway:
          'Strukturiertes Zerlegen in nachvollziehbare Zwischenschritte hebt p — braucht aber Validierung an jeder Nahtstelle.',
      },
      {
        id: 'f1-self-consistency',
        title: 'Self-Consistency Improves Chain of Thought Reasoning in Language Models',
        authorsOrOrg: 'Wang et al.',
        year: '2022',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2203.11171',
        relevance:
          'Belegt, dass Mehrheitsabstimmung über k unabhängige Inferenzpfade stochastische Einzelfehler drastisch reduziert.',
        keyTakeaway:
          'Bei teuren Einzelentscheidungen lässt sich p über Best-of-k-/Majority-Voting verbessern — zum Preis höherer Token-Kosten.',
      },
      {
        id: 'f1-lost-in-middle',
        title: 'Lost in the Middle: How Language Models Use Long Contexts',
        authorsOrOrg: 'Liu et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2307.03172',
        relevance:
          'Erklärt, warum lange Ketten mit wachsender Übergabe-Historie zusätzlich an Detailgenauigkeit verlieren.',
        keyTakeaway:
          'Kurze, gezielt gefilterte Übergaben schlagen überladene Agenten-Transkripte über viele Schritte hinweg.',
      },
    ],
  },
  {
    moduleId: 'F3',
    architectureSummary:
      'Unternehmenssuche mit KI (Enterprise RAG) scheitert im Alltag fast nie am Sprachmodell, sondern an drei klassischen Schwachstellen: ungenaue Suchtreffer bei exakten Nummern, veraltete Dokumentstände und fehlender Zugriffsschutz. Eine belastbare Architektur kombiniert daher sauberes Metadata-Tagging (Freigabestatus, Abteilung, Stand-Datum), einen strikten Pre-Retrieval ACL-Filter noch vor der Suche (damit geheime Texte das Modell gar nicht erst erreichen), Hybrid Search aus exakter Stichwortsuche (BM25) und sinnhafter Vektorsuche sowie anschließendes Reranking der besten Treffer.',
    mustKnowTakeaways: [
      'Zugriffsrechte (ACL/RBAC) müssen zwingend vor dem Abruf greifen (Pre-Retrieval) — ein Verbot im System-Prompt lässt sich per Prompt Injection aushebeln.',
      'Reine Vektorsuche verpasst oft exakte Begriffe wie „ISO-27001-A9“ oder Artikelnummern; erst Hybrid Search (BM25 + Vektor) liefert Treffsicherheit.',
      'Reranking sortiert die ersten 30–50 Suchkandidaten hochpräzise nach, sodass nur die besten 5–6 Belege ins teure Sprachmodell wandern.',
      'Ohne Metadata-Tagging (z. B. approved vs. archived, Gültigkeitsdatum) zitiert der Assistent selbstbewusst überholte Richtlinien von 2021.',
    ],
    devTranslations: [
      {
        devSays: '„Wir kombinieren BM25 und Vektorsuche per Hybrid Search (RRF).“',
        plainMeaning:
          'Zwei Suchverfahren arbeiten zusammen: BM25 findet exakte Stichwörter und Nummern, die Vektorsuche findet sinnverwandte Themen. Reciprocal Rank Fusion (RRF) führt beide Ranglisten fair zusammen.',
        businessImpact:
          'Verhindert, dass Kunden- oder Normennummern übersehen werden, und bleibt zugleich bei umgangssprachlichen Fragen treffsicher.',
      },
      {
        devSays: '„Ein Cross-Encoder-Reranking filtert die Top-40 auf die Top-6.“',
        plainMeaning:
          'Nach der schnellen Vorauswahl prüft ein spezialisiertes Sortiermodell jeden einzelnen Treffer genau gegen die Nutzerfrage.',
        businessImpact:
          'Hebt die Antwortqualität spürbar an und spart gleichzeitig Kontext-Tokens, weil nur die wirklich relevanten Absätze übergeben werden.',
      },
      {
        devSays: '„Die Berechtigung erzwingen wir als Pre-Retrieval ACL-Filter.“',
        plainMeaning:
          'Nur Dokumente, die die Gruppe des Nutzers wirklich lesen darf, werden überhaupt erst durchsucht — noch bevor die KI irgendetwas zu sehen bekommt.',
        businessImpact:
          'Die einzige belastbare Sicherheitslinie gegen versehentliche oder manipulierte Weitergabe von Gehalts-, Vorstands- oder HR-Daten.',
      },
      {
        devSays: '„Ohne sauberes Metadata-Tagging bleibt unser Index unsteuerbar.“',
        plainMeaning:
          'Jeder Dokument-Abschnitt trägt feste Etiketten wie Abteilung, Rolle, Land, Status (approved/archived) und Gültig-ab-Datum.',
        businessImpact:
          'Schützt davor, dass veraltete Entwürfe oder ausländische Sonderregeln in deutschen Fachbereichs-Antworten landen.',
      },
    ],
    blueprint: {
      title: 'Enterprise-RAG Sicherheits- & Suchkonfiguration',
      filename: 'enterprise_rag_retrieval.json',
      format: 'json',
      subtitle: 'Rechte- und Aktualitätsfilter vor der Suche, Hybrid-Ranking und verpflichtendes Zitat',
      code: `{
  "retrievalProfile": "enterprise_knowledge_v2",
  "preRetrievalFilters": {
    "enforceAclBeforeSearch": true,
    "allowedStatuses": ["approved"],
    "requiredMetadataTags": ["acl_groups", "department", "valid_from", "status"]
  },
  "hybridSearch": {
    "lexicalEngine": "bm25",
    "semanticEngine": "dense_vectors",
    "fusion": "reciprocal_rank_fusion",
    "candidatesTopK": 40
  },
  "reranker": {
    "enabled": true,
    "finalTopN": 6
  },
  "citationPolicy": "must_include_doc_id_and_version_date"
}`,
      annotations: [
        {
          label: 'preRetrievalFilters',
          explanation:
            'Harter Sicherheits- und Hygiene-Pförtner vor jeder Suche: Archivierte Dateien und unberechtigte Gruppen bleiben strikt unsichtbar.',
        },
        {
          label: 'hybridSearch',
          explanation:
            'Kombiniert exakte Worttreffer (BM25) für IDs/Paragraphen mit Bedeutungsähnlichkeit und fusioniert beide Ranglisten fair.',
        },
        {
          label: 'reranker',
          explanation:
            'Verdichtet die 40 groben Kandidaten auf die 6 treffendsten Textstellen — präziser und günstiger fürs Sprachmodell.',
        },
        {
          label: 'citationPolicy',
          explanation:
            'Zwingt jede Antwort auf überprüfbare Dokument-ID und Stand-Datum statt vager Behauptungen.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Greift Ihre Rechteprüfung (ACL/RBAC) technisch strikt vor der Suche — oder darf das Sprachmodell zunächst alle Treffer lesen?',
        goodAnswer:
          'Pre-Retrieval-Filterung anhand der echten AD-/IdP-Gruppen schließt gesperrte Dokumente aus, bevor Ranking oder Prompt überhaupt starten.',
        redFlag:
          '„Wir schreiben ins System-Prompt, dass das Modell vertrauliche HR-Dokumente nur an HR ausgeben soll.“',
      },
      {
        question:
          'Wie stellen Sie sicher, dass exakte Vertrags-, Artikel- oder Normennummern zuverlässig gefunden werden?',
        goodAnswer:
          'Per Hybrid Search (BM25-Keyword + Vektorsuche per RRF) und anschließendem Reranking der besten Kandidaten.',
        redFlag:
          '„Unsere Vektor-Datenbank deckt alles ab, eine klassische Stichwortsuche brauchen wir nicht mehr.“',
      },
      {
        question:
          'Welche Pflicht-Metadaten trennen aktuelle Freigaben von Entwürfen und Alt-Versionen — und wer pflegt diese im Alltag?',
        goodAnswer:
          'Status, Gültigkeitsdatum, Abteilung und ACL-Gruppen werden automatisch aus dem Quellsystem synchronisiert; archivierte Stände sind hart gesperrt.',
        redFlag:
          '„Die Metadaten ergänzen wir später in Phase 2, jetzt laden wir erst mal den gesamten SharePoint-Ordner hoch.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Enterprise-RAG & Zugriffsschutz',
      description:
        'Teste in drei typischen Security- und Such-Szenarien deine Sicherheit im Dialog mit CISO, IT und Fachbereich.',
      scenarios: [
        {
          id: 'F3-DLG-1',
          speakerRole: 'Cloud-Berater (Anbieter)',
          statement:
            '„Keine Sorge wegen der Vorstands-Boni-Ordner: Unser System-Prompt verbietet dem Chatbot ausdrücklich, diese Zahlen gegenüber Vertriebsmitarbeitern zu nennen.“',
          options: [
            {
              id: 'a',
              label:
                'Veto einlegen: Prompt-Verbote sind kein Zugriffsschutz. Verlangt wird ein harter Pre-Retrieval ACL-Filter, damit gesperrte Dokumente das Modell nie erreichen.',
              rationale:
                'Sprachmodelle lassen sich über geschickte Rückfragen (Prompt Injection) austricksen; Sicherheit muss vor dem Kontextfenster erzwungen werden.',
            },
            {
              id: 'b',
              label: 'Den Warnhinweis im System-Prompt einfach fett in Großbuchstaben wiederholen.',
              rationale:
                'Großbuchstaben ändern nichts daran, dass geheime Daten technisch im Kontext des Modells liegen.',
            },
            {
              id: 'c',
              label: 'Zustimmen, solange die Vertriebsmitarbeiter eine Vertraulichkeits-Richtlinie unterschreiben.',
              rationale:
                'Verlagert ein klares Architektur- und DSGVO-Versagen auf die Mitarbeitenden.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'F3-DLG-2',
          speakerRole: 'IT-Betriebsleiterin',
          statement:
            '„Sobald jemand exakt nach ‚ISO-27001-A9‘ oder einer Ersatzteilnummer fragt, liefert unser reines Vektor-RAG völlig allgemeine IT-Texte statt des richtigen Dokuments.“',
          options: [
            {
              id: 'a',
              label: 'Allen Nutzern empfehlen, Artikelnummern künftig zu umschreiben statt sie direkt einzutippen.',
              rationale:
                'Umständlich und praxisfern — genau für exakte Nummern gibt es etablierte Suchkombinationen.',
            },
            {
              id: 'b',
              label:
                'Hybrid Search (BM25 + Vektor) mit anschließendem Reranking einfordern, damit exakte Nummern und inhaltliche Ähnlichkeit gemeinsam ranken.',
              rationale:
                'Behebt den typischen blinden Fleck reiner Vektorsuche sofort und messbar.',
            },
            {
              id: 'c',
              label: 'Die Vektor-Datenbank komplett löschen und nur noch eine Volltextsuche ohne KI erlauben.',
              rationale:
                'Verwirft die Stärke semantischer Suche für umgangssprachliche Fragen — die Kombination gewinnt.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'F3-DLG-3',
          speakerRole: 'Programmmanager',
          statement:
            '„Wenn wir in Version 1 auf Metadata-Tagging für Status und Gültigkeitsdatum verzichten, gehen wir zwei Wochen früher live!“',
          options: [
            {
              id: 'a',
              label: 'Freigeben — Alt-Versionen können die Mitarbeitenden ja am Text selbst erkennen.',
              rationale:
                'Zwei Wochen früherer Start erkauft durch falsche Antworten auf Basis veralteter Richtlinien zerstört Vertrauen sofort.',
            },
            {
              id: 'b',
              label: 'Die Fachabteilung bitten, das Wort „ALT“ künftig manuell in jeden Absatz einzutippen.',
              rationale:
                'Unzuverlässig, nicht skalierbar und vom Suchsystem kaum sicher ausfilterbar.',
            },
            {
              id: 'c',
              label:
                'Ablehnen: Mindestens status (freigegeben vs. archiviert), acl_groups und valid_from sind Pflicht vor dem Go-Live, sonst zitiert der Bot veraltete Regeln.',
              rationale:
                'Schützt Fachbereich und Reputation mit vertretbarem Minimal-Aufwand ab Tag 1.',
            },
          ],
          bestOptionId: 'c',
        },
      ],
    },
    primarySources: [
      {
        id: 'f3-rag',
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        authorsOrOrg: 'Lewis et al.',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.11401',
        relevance:
          'Architektur-Grundlage für die Trennung von Retrieval-Index und LLM-Generierung inkl. Quellenrückverfolgbarkeit.',
        keyTakeaway:
          'Nur sauber abgerufene Dokumente ermöglichen aktuelle, überprüfbare Unternehmensantworten.',
      },
      {
        id: 'f3-contextual-retrieval',
        title: 'Introducing Contextual Retrieval',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        relevance:
          'Verbindet kontextuelle Chunk-Präfixe mit BM25 + Embeddings über Reciprocal Rank Fusion (RRF) und optionales Reranking.',
        keyTakeaway:
          'Hybrid Search (Keyword + Vektor) mit RRF reduziert fehlgeschlagene Treffer gegenüber reiner Vektorsuche deutlich.',
      },
      {
        id: 'f3-ai-system-design-guide',
        title: 'AI System Design Guide',
        authorsOrOrg: 'ombharatiya (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/ombharatiya/ai-system-design-guide/blob/main/README.md',
        relevance:
          'Praxisorientierter System-Design-Leitfaden zu produktiven RAG-Pipelines, Chunking, Freshness und Evaluation.',
        keyTakeaway:
          'Zugriffskontrolle, Index-Lebenszyklus und Retrieval-Evals gehören von Tag 1 in die Enterprise-Architektur.',
      },
    ],
  },
  {
    moduleId: 'F2',
    architectureSummary:
      'Komplexe Aufgaben scheitern im Alltag oft an überladenen „Mega-Prompts“, die Extraktion, Regelprüfung und Mail-Entwurf in einem einzigen Anlauf vermischen — unlesbar, untestbar und unwartbar. Moderne Systeme zerlegen den Ablauf in wenige klar getrennte Stufen mit festen JSON-Verträgen dazwischen. Durch Structured Outputs im Strict Mode erzwingt der KI-Anbieter das vereinbarte Format schon während der Erzeugung, während wenige gezielte Beispielpaare (Few-Shot) knifflige Grenzfälle absichern und saubere Schema-Versionierung verhindert, dass Feldänderungen still nachgelagerte Systeme sprengen.',
    mustKnowTakeaways: [
      'Ein 6-seitiger Mega-Prompt wirkt anfangs bequem, verhindert aber Fehlersuche im Detail — 2 bis 4 klar getrennte Stufen sind wartbar und testbar.',
      'Structured Outputs / Strict Mode verhindern kaputte JSON-Syntax technisch an der Quelle; die bloße Prompt-Bitte „Antworte nur als JSON“ bricht im Betrieb regelmäßig.',
      '2 bis 5 reale Few-Shot-Beispiele (inkl. kniffliger Randfälle) schlagen lange allgemeine Belehrungen in Präzision und Stabilität.',
      'Ohne Schema-Versionierung (v1 → v2) führt ein einziger umbenannter Feldname am Freitagabend zu stillen Import-Ausfällen im ERP.',
    ],
    devTranslations: [
      {
        devSays: '„Wir schalten Structured Outputs im Strict Mode an.“',
        plainMeaning:
          'Das Modell wird technisch gezwungen, ausschließlich nach dem vorgegebenen JSON-Schema zu antworten — unerlaubte Felder oder falsche Datentypen können nicht mehr entstehen.',
        businessImpact:
          'Beendet das fragile Basteln mit Text-Parsern und senkt Format-bedingte Prozessabbrüche drastisch (inhaltlich prüfen muss man aber weiterhin).',
      },
      {
        devSays: '„Lieber Few-Shot statt eines weiteren Mega-Prompts.“',
        plainMeaning:
          'Statt seitenlanger abstrakter Regeln zerlegt man die Aufgabe in kleine Schritte und zeigt je Schritt 2–5 konkrete Vorher-Nachher-Musterbeispiele.',
        businessImpact:
          'Macht Fachbereichswissen greifbar überprüfbar — Teams können Randfälle direkt als Beispiele pflegen, ohne kryptische Prompt-Prosa zu entschlüsseln.',
      },
      {
        devSays: '„Das ist ein Breaking Change — wir brauchen Schema-Versionierung.“',
        plainMeaning:
          'Umbenannte oder gelöschte Felder im Datenvertrag machen bestehende Abnehmer inkompatibel; deshalb laufen v1 und v2 übergangsweise sauber getrennt.',
        businessImpact:
          'Verhindert nächtliche Ausfälle zwischen KI-Plattform, Middleware und ERP bei laufender Weiterentwicklung.',
      },
      {
        devSays: '„Per Task-Dekomposition trennen wir Extraktion, Match und Synthese.“',
        plainMeaning:
          'Ein Großauftrag wird in drei kleine, prüfbare Spezialaufgaben gespalten, jeweils mit eigenem Ein- und Ausgabe-Vertrag.',
        businessImpact:
          'Wenn ein Ergebnis nicht stimmt, sieht man in Sekunden, welche Stufe geirrt hat — statt im schwarzen Loch eines Gesamt-Prompts zu suchen.',
      },
    ],
    blueprint: {
      title: 'Versionierter I/O-Vertrag im Strict Mode (Ausschreibung)',
      filename: 'io_contract_stage_a.json',
      format: 'json',
      subtitle: 'Strikter Stufenvertrag mit erlaubten Listenwerten, ehrlichem null und Versionsnummer',
      code: `{
  "contractId": "rfp_requirement_extract",
  "schemaVersion": "2.1.0",
  "strictMode": true,
  "additionalProperties": false,
  "breakingChangePolicy": "keep_v1_active_30_days",
  "properties": {
    "criterion": { "type": "string" },
    "sourcePage": { "type": ["integer", "null"] },
    "severity": { "type": "string", "enum": ["ko", "soll"] },
    "evidenceQuote": { "type": ["string", "null"] }
  },
  "required": ["criterion", "sourcePage", "severity", "evidenceQuote"],
  "fewShotExamplesCount": 4
}`,
      annotations: [
        {
          label: 'schemaVersion & breakingChangePolicy',
          explanation:
            'Nummeriert den Datenvertrag sauber und garantiert 30 Tage Übergangsfrist, falls sich Feldnamen in einer neuen Version ändern.',
        },
        {
          label: 'strictMode & additionalProperties: false',
          explanation:
            'Schließt unerwünschte Zusatzfelder und kaputte JSON-Syntax bereits beim Erzeugen der Modellantwort aus.',
        },
        {
          label: 'enum & null-Erlaubnis',
          explanation:
            'Erlaubt nur „ko“ oder „soll“ (kein „mega_kritisch“) und erzwingt bei fehlender Seitenzahl ehrliches null statt Raten.',
        },
        {
          label: 'fewShotExamplesCount',
          explanation:
            'Vier konkrete Beispiele (inkl. Randfällen) ersetzen lange, missverständliche Textregeln im System-Prompt.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Erzwingen Sie das JSON-Format technisch per Structured Outputs / Strict Mode — oder steht es nur als Textbitte im Prompt?',
        goodAnswer:
          'Strict Mode ist auf API-Ebene aktiv, additionalProperties: false ist gesetzt und eine dünne Prüflogik checkt zusätzlich semantische Regeln.',
        redFlag:
          '„Wir schreiben groß ‚ANTWORTE NUR IN GÜLTIGEM JSON‘ rein — das klappt meistens.“',
      },
      {
        question:
          'Wie viele Aufgaben stecken aktuell in einem einzelnen Prompt — und wie zeigen Sie uns, in welcher Teil-Stufe ein Fehler entsteht?',
        goodAnswer:
          'Getrennt in Extraktion, Regelabgleich und Synthese mit wenigen klaren Few-Shot-Beispielen und eigenem Log pro Stufe.',
        redFlag:
          '„Es ist ein gewachsener Master-Prompt, damit die KI den gesamten Kontext auf einmal hat.“',
      },
      {
        question:
          'Wie versionieren Sie Schema-Änderungen, damit ein Update nicht still unser ERP oder Reporting lahmlegt?',
        goodAnswer:
          'Feste Versionsnummern (z. B. 2.1.0), Rückwärtskompatibilität für additive Felder und parallele Laufzeit bei Breaking Changes.',
        redFlag:
          '„Wir passen das Schema bei Bedarf direkt live an und sagen dem ERP-Team im Chat Bescheid.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Task-Zerlegung & Datenverträge',
      description:
        'Erkenne in drei kurzen Abstimmungen, wie du aus fragilen Prompts belastbare Schnittstellen machst.',
      scenarios: [
        {
          id: 'F2-DLG-1',
          speakerRole: 'Prompt-Berater',
          statement:
            '„Für die Ausschreibungsprüfung bauen wir einen einzigen umfassenden Mega-Prompt: Er liest 40 Seiten, prüft unsere ISO-Kriterien, rechnet Risikopunkte und schreibt direkt die Go/No-Go-Mail.“',
          options: [
            {
              id: 'a',
              label: 'Sofort starten — ein einzelner Prompt spart Schnittstellenarbeit und lässt sich schneller vorzeigen.',
              rationale:
                'Im Prototyp schnell, im Betrieb eine Blackbox: Niemand erkennt mehr, ob die Extraktion, der Abgleich oder die Zusammenfassung geirrt hat.',
            },
            {
              id: 'b',
              label:
                'In drei schlanke Stufen zerlegen (Extraktion -> Code-Abgleich gegen Produktmatrix -> Zusammenfassung), jeweils mit strengem JSON-Vertrag dazwischen.',
              rationale:
                'Macht Fehler sofort lokalisierbar, ermöglicht echten Code-Abgleich und erlaubt Tests einzelner Bausteine.',
            },
            {
              id: 'c',
              label: 'Den Mega-Prompt behalten, aber alle Regeln zusätzlich auf Englisch anhängen.',
              rationale:
                'Macht den Prompt noch länger und unwartbarer, ohne das Architekturproblem zu lösen.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'F2-DLG-2',
          speakerRole: 'Backend-Entwickler',
          statement:
            '„Ich benenne im JSON-Vertrag schnell severity in priorityLevel um — klingt sauberer — und spiele das vor dem Wochenende noch schnell live.“',
          options: [
            {
              id: 'a',
              label:
                'Stoppen: Das ist ein Breaking Change. Schema-Versionierung nutzen (v2), v1 übergangsweise parallel halten und Abnehmer vorab testen lassen.',
              rationale:
                'Schützt nachgelagerte ERP- und Dashboard-Importe vor stillen Wochenend-Ausfällen.',
            },
            {
              id: 'b',
              label: 'Durchwinken, weil sauberere Variablennamen immer Priorität haben.',
              rationale:
                'Namenskosmetik ohne Versionierung bricht produktive Schnittstellen sofort.',
            },
            {
              id: 'c',
              label: 'Das Feld ganz streichen, damit keine Benennungsdiskussion mehr nötig ist.',
              rationale:
                'Entfernt geschäftskritische Risikoinformationen aus der Pipeline.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'F2-DLG-3',
          speakerRole: 'KI-Anbieter',
          statement:
            '„Strict Mode brauchen wir nicht wirklich — unser Prompt bittet das Modell höflich um reines JSON, und meistens passt die Formatierung auch.“',
          options: [
            {
              id: 'a',
              label: 'Einverstanden, solange wir eine freundliche Fehlermeldung für den Fall zeigen, dass das JSON kaputt ist.',
              rationale:
                '„Meistens“ bedeutet bei 10.000 Vorgängen hunderte vermeidbare Abbrüche im Monat.',
            },
            {
              id: 'b',
              label: 'Einfach die Temperatur auf 0,9 stellen, damit das Modell kreativer beim Format bleibt.',
              rationale:
                'Hohe Temperatur erhöht Syntaxfehler sogar deutlich.',
            },
            {
              id: 'c',
              label:
                'Auf native Structured Outputs / Strict Mode mit definiertem Schema und Few-Shot-Randfällen bestehen.',
              rationale:
                'Technische Erzwingung plus wenige klare Beispiele eliminiert Formatfehler an der Wurzel.',
            },
          ],
          bestOptionId: 'c',
        },
      ],
    },
    primarySources: [
      {
        id: 'f2-structured-output',
        title: 'Structured Outputs — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/structured-output',
        relevance:
          'Technische Referenz für das Erzwingen strenger JSON-Schemas zwischen LLM-Aufrufen statt fragiler Prompt-Formatierung.',
        keyTakeaway:
          'Deterministische Output-Verträge verwandeln Einzelschritte in austauschbare, testbare Bausteine.',
      },
      {
        id: 'f2-openapi',
        title: 'OpenAPI Specification v3.2.1',
        authorsOrOrg: 'OpenAPI Initiative',
        year: '2026',
        kind: 'standard',
        url: 'https://spec.openapis.org/oas/v3.2.1.html',
        relevance:
          'Standard (Release Sept. 2026) zur formalen Definition von Pflichtfeldern, Enums, Nullable-Feldern und Fehler-Envelopes.',
        keyTakeaway:
          'Klare Schnittstellenverträge senken Kopplung und erleichtern Unit-Tests einzelner Pipeline-Stufen.',
      },
      {
        id: 'f2-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Beschreibt das Prompt-Chaining-Pattern mit programmatischen Gates zwischen fokussierten Teilaufgaben.',
        keyTakeaway:
          'Wenige sauber getrennte Schritte mit harten Code-Gates übertreffen komplexe All-in-One-Prompts deutlich.',
      },
    ],
  },
];
