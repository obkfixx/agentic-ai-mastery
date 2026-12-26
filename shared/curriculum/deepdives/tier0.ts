import type { ModuleDeepDive } from '../../types.js';

export const TIER_0_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'B1',
    architectureSummary:
      'In verlässlichen KI-Systemen ersetzt ein Sprachmodell niemals exakte Geschäftslogik: Es ist ein Wahrscheinlichkeitsmodell, das Wortbausteine nach statistischer Ähnlichkeit vorhersagt, kein Taschenrechner und keine Regelmaschine. Deshalb platziert die bewährte Architektur (Hybrid-Sandwich) das Sprachmodell nur dort, wo unstrukturierte Sprache verstanden werden muss — etwa E-Mails oder Lieferanten-PDFs — und legt davor sowie dahinter festen, berechenbaren Programmcode für Rechen-, Dubletten- und Freigabeprüfungen. Für reine Zahlenprognosen auf sauberen Tabellen (etwa Kündigungsrisiko oder Betrugserkennung) ist klassisches Predictive ML fast immer günstiger, genauer kalibriert und leichter prüfbar als ein großes Sprachmodell.',
    mustKnowTakeaways: [
      'Faustregel für jedes Meeting: Feste Regeln (z. B. 19 % MwSt., Dublettencheck, Freigabegrenze) gehören in klassischen Code — niemals ins Sprachmodell.',
      'Für strukturierte Tabellendaten mit Zahlenprognosen (z. B. Churn-Score) schlägt klassisches Predictive ML ein LLM meist deutlich bei Kosten, Tempo und Kalibrierung.',
      'Das Hybrid-Sandwich begrenzt KI auf das Verstehen unstrukturierter Texte; die verbindliche Entscheidung bleibt prüfbar im deterministischen Regelwerk.',
      'Nicht-Determinismus ist kein Bug, sondern Bauart: Identische Eingaben können bei Sprachmodellen leicht unterschiedliche Ergebnisse liefern.',
    ],
    devTranslations: [
      {
        devSays: '„Dieser Prozessschritt ist probabilistisch, nicht deterministisch.“',
        plainMeaning:
          'Klassischer Code liefert bei gleicher Eingabe immer dasselbe Ergebnis (wie ein Lichtschalter). Ein Sprachmodell schätzt Wahrscheinlichkeiten und kann variieren.',
        businessImpact:
          'Verbindliche Zahlen, Steuersätze, Buchungen und Rechtsgrenzen dürfen nicht auf Schätzungen beruhen, sondern brauchen harten Prüfcode nach dem KI-Schritt.',
      },
      {
        devSays: '„Für das Scoring nehmen wir Predictive ML statt GenAI.“',
        plainMeaning:
          'Predictive ML lernt Muster aus strukturierten Tabellen und gibt eine kalibrierte Zahl zurück (z. B. 0,78 Kündigungswahrscheinlichkeit). GenAI verarbeitet freie Sprache.',
        businessImpact:
          'Spart ein Vielfaches an laufenden Rechenkosten, läuft in Millisekunden und lässt sich gegenüber Controlling und Revision sauberer belegen.',
      },
      {
        devSays: '„Wegen Non-Determinism / Variance haben wir leicht schwankende Outputs.“',
        plainMeaning:
          'Selbst derselbe Prompt auf demselben Dokument erzeugt nicht garantiert wortidentische Antworten, weil kleinste Rundungen bei der Wortwahl verschiedene Pfade auslösen.',
        businessImpact:
          'Qualität muss über Stichproben und definierte Toleranzgrenzen gemessen werden — ein einzelner gelungener Live-Test in der Demo beweist noch nichts.',
      },
      {
        devSays: '„Wir kapseln das LLM in ein Hybrid-Sandwich mit Guard-Code.“',
        plainMeaning:
          'Vor der KI werden Eingaben normiert; die KI extrahiert nur Felder aus Freitext; danach prüft fester Code Mathe, Format, Dubletten und Limits.',
        businessImpact:
          'Verhindert teure Fehlbuchungen und macht das System auditierbar, ohne auf die Flexibilität moderner Sprachmodelle verzichten zu müssen.',
      },
    ],
    blueprint: {
      title: 'Hybrid-Sandwich-Konfiguration (Rechnungseingang)',
      filename: 'hybrid_invoice_routing.json',
      format: 'json',
      subtitle: 'Lesbarer Architekturvertrag: Wo KI arbeiten darf und wo fester Code übernimmt',
      code: `{
  "workflow": "invoice_intake_hybrid",
  "taskRouting": {
    "vatAndTotalsMath": "deterministic_code",
    "vendorChurnScoring": "predictive_ml",
    "freeTextEmailExtraction": "llm_hybrid"
  },
  "llmScope": {
    "allowedActions": ["extract_fields_from_unstructured_text"],
    "forbiddenActions": ["calculate_tax", "approve_payment", "book_erp"]
  },
  "postValidationCode": {
    "checkExactVatMath": true,
    "blockDuplicateInvoiceIds": true,
    "autoApproveMaxEur": 500
  },
  "onValidationFailure": "escalate_to_cost_center_queue"
}`,
      annotations: [
        {
          label: 'taskRouting',
          explanation:
            'Legt vorab verbindlich fest, welcher Schritt in festen Code, klassisches Predictive ML oder ein Sprachmodell geht.',
        },
        {
          label: 'llmScope.forbiddenActions',
          explanation:
            'Sperrt ausdrücklich Rechnen, Freigaben und Buchungen für die KI — genau hier entstehen die teuersten Haftungsrisiken.',
        },
        {
          label: 'postValidationCode',
          explanation:
            'Die untere Sandwich-Hälfte: Nachprüfen der Mehrwertsteuer, Dublettensperre und harte Betragsgrenze von 500 EUR.',
        },
        {
          label: 'onValidationFailure',
          explanation:
            'Abgefangene Rechen- oder Dublettenfehler verschwinden nicht still, sondern landen sofort bei der zuständigen Kostenstelle.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Welche Schritte in Ihrer Lösung laufen in deterministischem Code — und welche tatsächlich über ein Sprachmodell?',
        goodAnswer:
          'Das LLM extrahiert nur unstrukturierte Textfelder; Steuersätze, Summen, Dubletten und Freigabegrenzen prüft klassischer, getesteter Code.',
        redFlag:
          '„Das macht alles unser smarter Agent in einem großen Prompt — der kann ziemlich gut rechnen.“',
      },
      {
        question:
          'Warum setzen Sie hier auf GenAI statt auf klassisches Predictive ML oder einfache Geschäftsregeln?',
        goodAnswer:
          'Es gibt wirklich unstrukturierte Texte (E-Mails, PDFs, Verträge); rein tabellarische Scorings lösen wir separat mit günstigerem Predictive ML.',
        redFlag:
          '„GenAI ist unser Standard für alle neuen Use Cases, das ist einfach moderner.“',
      },
      {
        question:
          'Wie messen und begrenzen Sie die Schwankungsbreite (Varianz) bei identischen Eingaben?',
        goodAnswer:
          'Wir testen gegen ein repräsentatives Testset mit Mehrfachläufen, messen Abweichungsquoten und fangen Ausreißer über harte Prüfregeln ab.',
        redFlag:
          '„In unserer Demo gestern liefen alle drei Beispiel-PDFs fehlerfrei durch.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Determinismus & Modellwahl',
      description:
        'Prüfe in drei typischen Projektsituationen, wie du auf Entwickler- und Anbieter-Aussagen treffsicher reagierst.',
      scenarios: [
        {
          id: 'B1-DLG-1',
          speakerRole: 'Anbieter-Projektleiter',
          statement:
            '„Für den Rechnungseingang spart unser Agent enorm Entwicklungszeit: Er liest die PDFs, rechnet Netto und 19 % MwSt. direkt selbst aus und gibt bis 500 EUR automatisch frei.“',
          options: [
            {
              id: 'a',
              label: 'Zustimmen, solange im System-Prompt steht: „Rechne exakt und mache keine Fehler.“',
              rationale:
                'Eine Höflichkeitsbitte im Prompt verwandelt ein probabilistisches Sprachmodell nicht in einen verlässlichen Taschenrechner.',
            },
            {
              id: 'b',
              label:
                'Trennen einfordern: Die KI extrahiert nur Felder aus dem PDF; MwSt.-Rechnung, Dublettencheck und 500-EUR-Limit gehören in festen Prüfcode.',
              rationale:
                'Genau das ist das Hybrid-Sandwich: Es verbindet Sprachverständnis mit prüfbarer Rechen- und Buchungssicherheit.',
            },
            {
              id: 'c',
              label: 'Das gesamte Projekt sofort stoppen, weil Sprachmodelle für Rechnungseingang grundsätzlich ungeeignet sind.',
              rationale:
                'Unstrukturierte Lieferanten-PDFs auszulesen ist sogar eine Paradedisziplin von LLMs — falsch ist nur das Auslagern der Rechen- und Freigabelogik.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'B1-DLG-2',
          speakerRole: 'Data Scientist (intern)',
          statement:
            '„Für die Kündigungsprognose auf unserer CRM-Tabelle würde ich kein LLM empfehlen, sondern klassisches Predictive ML — das ist günstiger, schneller und besser kalibriert.“',
          options: [
            {
              id: 'a',
              label:
                'Unterstützen und nach Datenqualität, Kalibrierung sowie Monitoring gegen Drift fragen — genau dafür ist Predictive ML das richtige Werkzeug.',
              rationale:
                'Starkes Fachgespräch auf Augenhöhe: Bei strukturierten Tabellendaten ist Predictive ML wirtschaftlich und auditierbar klar überlegen.',
            },
            {
              id: 'b',
              label:
                'Auf ein aktuelles Frontier-LLM bestehen, damit wir dem Vorstand ein echtes GenAI-Leuchtturmprojekt zeigen können.',
              rationale:
                'Technologie-Hype vor Passung treibt Token-Kosten unnötig hoch und liefert meist schlechter kalibrierte Risikowerte.',
            },
            {
              id: 'c',
              label:
                'Ablehnen, weil wir nur einen einzigen KI-Anbieter für alle Abteilungen lizenziert haben wollen.',
              rationale:
                'Ein generisches LLM für Zahlenprognosen einzusetzen verschwendet Budget und erhöht das Risiko schlechter Geschäftsentscheidungen.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'B1-DLG-3',
          speakerRole: 'Fachbereichsleitung Einkauf',
          statement:
            '„Wenn ich denselben Lieferantenbrief zweimal hochlade, erwarte ich Buchstabe für Buchstabe die absolut identische KI-Antwort — sonst kann ich der Lösung nicht trauen.“',
          options: [
            {
              id: 'a',
              label:
                'Zusichern, dass der IT-Dienstleister die Varianz durch einen kurzen Patch vollständig auf 0,0 % abschaltet.',
              rationale:
                'Widerspricht der Funktionsweise moderner Sprachmodelle; selbst bei Temperatur 0 bleiben kleine numerische Abweichungen möglich.',
            },
            {
              id: 'b',
              label:
                'Raten, den Prompt länger zu formulieren und alle Antworten manuell durch zwei Teams gegenzulesen.',
              rationale:
                'Löst weder das Verständnisproblem noch skaliert pauschale Doppelprüfung wirtschaftlich.',
            },
            {
              id: 'c',
              label:
                'Erklären, dass Sprachmodelle probabilistisch arbeiten: Entscheidend sind einheitliche Pflichtfelder, Prüfregeln im Code und gemessene Toleranzen statt Wortidentität.',
              rationale:
                'Schafft realistische Erwartungen im Fachbereich und verlagert Vertrauen auf messbare Qualitäts-Gates.',
            },
          ],
          bestOptionId: 'c',
        },
      ],
    },
    primarySources: [
      {
        id: 'b1-transformer',
        title: 'Attention Is All You Need',
        authorsOrOrg: 'Vaswani et al.',
        year: '2017',
        kind: 'paper',
        url: 'https://arxiv.org/abs/1706.03762',
        relevance:
          'Begründet die Transformer-Architektur, deren probabilistische Token-Vorhersage erklärt, warum LLMs keine exakten Rechenmaschinen sind.',
        keyTakeaway:
          'Self-Attention berechnet gewichtete Wahrscheinlichkeitsverteilungen über Kontext-Tokens statt deterministischer Programmpfade.',
      },
      {
        id: 'b1-gpt3',
        title: 'Language Models are Few-Shot Learners',
        authorsOrOrg: 'Brown et al. (OpenAI)',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.14165',
        relevance:
          'Zeigt, wie große Sprachmodelle per In-Context Learning sprachliche Aufgaben generalisieren — und zugleich bei strikten Regeln variieren.',
        keyTakeaway:
          'LLMs glänzen bei unscharfer Sprache und wenigen Beispielen, bleiben aber probabilistische Generatoren.',
      },
      {
        id: 'b1-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Leitfaden für die klare Trennung von einfachem deterministischem Code, komponierbaren Workflows und echten Agenten.',
        keyTakeaway:
          'Immer mit der einfachsten deterministischen Lösung starten und KI nur dort einsetzen, wo Flexibilität tatsächlich Wert stiftet.',
      },
    ],
  },
  {
    moduleId: 'B2',
    architectureSummary:
      'Sprachmodelle lesen keine Wörter, sondern Wortbausteine (Tokens) — im Deutschen wegen langer Zusammensetzungen im Schnitt nur rund 3,5 Zeichen pro Token, weshalb deutsche Texte spürbar mehr Token kosten als englische. Ein riesiges Kontextfenster schützt nicht vor Qualitätsverlust: Informationen tief in der Mitte langer Prompts werden statistisch häufiger übersehen („Context Rot“ bzw. „Lost in the Middle“). Über Temperatur und Top-P steuern Entwickler, wie eng oder kreativ das Modell aus den nächsten wahrscheinlichen Tokens auswählt; Prompt Caching speichert wiederkehrende Regelblöcke günstig zwischen, während Thinking/Reasoning Tokens stille Denkschritte erzeugen, die auf der Rechnung als teure Output-Tokens auftauchen.',
    mustKnowTakeaways: [
      'Deutsche Texte brauchen ~3,5 Zeichen pro Token — plane bei Verträgen und Richtlinien 15–25 % mehr Token-Budget ein als bei englischen Schätzungen.',
      'Großes Kontextfenster ≠ hohe Aufmerksamkeit: Wichtige Regeln und Ausnahmen gehören an den Anfang oder ans Ende, nicht in die Mitte langer Anhänge.',
      'Thinking/Reasoning Tokens sind unsichtbare Denkschleifen und werden als deutlich teurere Output-Tokens abgerechnet — sie gehören nur auf wirklich komplexe Fälle.',
      'Prompt Caching senkt Kosten für wiederkehrende System-Regeln und Beispiele in Serienprozessen oft um 50–90 % und verkürzt die Antwortzeit.',
    ],
    devTranslations: [
      {
        devSays: '„Da sehen wir Context Rot / Lost in the Middle.“',
        plainMeaning:
          'Obwohl technisch noch Platz im Kontextfenster wäre, übersieht das Modell Fakten in der Mitte langer Dokumenthaufen deutlich häufiger als am Rand.',
        businessImpact:
          '„Einfach alle 200 PDFs reinwerfen“ führt zu stillen Auslassungen und unnötig hohen Kosten — gezielte Vorauswahl schlägt riesige Fenster.',
      },
      {
        devSays: '„Die Thinking/Reasoning Tokens treiben unsere Latenz und Rechnung.“',
        plainMeaning:
          'Bevor eine Antwort erscheint, rechnet ein Reasoning-Modell hunderte bis tausende interne Denkschritte durch — alle kosten den höheren Output-Preis.',
        businessImpact:
          'Für einfache Extraktion oder Sortierung ist ein Reasoning-Modell pure Geldverschwendung; erst bei kniffliger Logik zahlt es sich aus.',
      },
      {
        devSays: '„Wir drehen Temperature auf 0,1 und setzen Top-P sauber.“',
        plainMeaning:
          'Temperature steuert, wie stark das Modell auf den wahrscheinlichsten Baustein fokussiert; Top-P kappt den langen Schwanz unwahrscheinlicher Wortkandidaten.',
        businessImpact:
          'Fakten-Extraktion braucht niedrige Werte (0,0–0,2) für verlässliche Ruhe; hohe Werte (> 0,7) gehören nur in Brainstorming oder Marketing-Entwürfe.',
      },
      {
        devSays: '„Ohne Prompt Caching zahlen wir das Regelwerk jedes Mal voll.“',
        plainMeaning:
          'Statische Präfixe (z. B. 6.000 Tokens Prüfrichtlinie) werden vom Anbieter zwischengespeichert statt bei jeder Anfrage neu berechnet.',
        businessImpact:
          'Hebt den Business Case sofort: Bei 50.000 Anfragen/Monat schrumpfen die monatlichen Input-Kosten oft um mehr als die Hälfte.',
      },
    ],
    blueprint: {
      title: 'Inferenz- & Kostenprofil für Vertragsprüfung',
      filename: 'inference_budget_policy.json',
      format: 'json',
      subtitle: 'Steuert Token-Budget, Aufmerksamkeit, Kreativitätsregler und Caching in Produktion',
      code: `{
  "profile": "contract_clause_extraction",
  "modelTier": "fast_standard",
  "tokenLimits": {
    "maxContextTokens": 32000,
    "maxOutputTokens": 600,
    "germanCharsPerTokenEstimate": 3.5
  },
  "sampling": {
    "temperature": 0.1,
    "topP": 0.9
  },
  "reasoning": {
    "enabled": false,
    "maxThinkingTokens": 0
  },
  "promptCaching": {
    "enabled": true,
    "cachedStaticPrefixTokens": 6000
  },
  "contextPlacement": "critical_rules_first_and_last"
}`,
      annotations: [
        {
          label: 'tokenLimits',
          explanation:
            'Deckelt Kontext- und Antwortlänge pro Anfrage und rechnet realistisch mit dem deutschen Verbrauch (~3,5 Zeichen je Token).',
        },
        {
          label: 'sampling',
          explanation:
            'Niedrige Temperatur (0,1) hält die Extraktion eng an den wahrscheinlichsten Fakten; Top-P verhindert abstruse Wort-Ausreißer.',
        },
        {
          label: 'reasoning',
          explanation:
            'Bewusst abgeschaltet für Standard-Extraktion, damit keine unsichtbaren Thinking Tokens die Rechnung vervielfachen.',
        },
        {
          label: 'promptCaching & contextPlacement',
          explanation:
            'Spart Geld beim wiederkehrenden 6.000-Token-Regelwerk und schützt durch klare Rand-Platzierung vor Lost in the Middle.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Haben Sie Ihr Kostenmodell auf echte deutsche Token-Zahlen und inklusive etwaiger Thinking/Reasoning Tokens gerechnet?',
        goodAnswer:
          'Ja, wir messen direkt am deutschen Testkorpus (~3,5 Zeichen/Token), weisen Output- und Thinking-Tokens getrennt aus und nutzen Reasoning nur bei Eskalationen.',
        redFlag:
          '„Wir rechnen einfach mit 1 Wort = 1 Token und den günstigen Input-Listenpreisen.“',
      },
      {
        question:
          'Wo stehen die kritischsten Regeln im Prompt — und ab welcher Länge nutzen Sie gezieltes Retrieval statt Volltext-Anhang?',
        goodAnswer:
          'Statische Kernregeln stehen am Anfang, das Ausgabeformat am Ende; lange Archive werden vorgefiltert statt blind ins Kontextfenster gekippt.',
        redFlag:
          '„Unser Modell hat 1 Million Tokens Fenster, da packen wir einfach alles zusammen rein.“',
      },
      {
        question:
          'Welche Profil-Einstellungen (Temperature bzw. Reasoning-Effort) sind gesetzt und ist Prompt Caching für den wiederkehrenden Regelblock aktiv?',
        goodAnswer:
          'Klassische Modelle laufen für Fakten auf Temperature 0,0–0,2, während moderne 2026-Modelle (Gemini 3.5+/4, Claude 4.7+/5.x, GPT-6.x) Temperature abgeschafft haben und über Reasoning-Effort & strukturierte Schemas gesteuert werden — jeweils mit stabilem Präfix für Prompt Caching.',
        redFlag:
          '„Wir lassen die Standardwerte des Anbieters drin — ums Caching kümmern wir uns irgendwann später.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Token-Ökonomie & Kontextfenster',
      description:
        'Erkenne in drei kurzen Dialogen teure Denkfehler rund um Kontextlänge, Denktokens und Kreativitätsregler.',
      scenarios: [
        {
          id: 'B2-DLG-1',
          speakerRole: 'Solution Architect (Anbieter)',
          statement:
            '„Dank 1-Million-Token-Fenster sparen wir uns eine Suchschicht: Wir hängen bei jeder Mitarbeiterfrage einfach alle 150 HR-Richtlinien komplett mit an.“',
          options: [
            {
              id: 'a',
              label: 'Lob aussprechen, weil weniger Komponenten automatisch höhere Antwortqualität bedeuten.',
              rationale:
                'Genau das Gegenteil passiert: Mehr irrelevanter Text verwässert die Aufmerksamkeit und vervielfacht Latenz sowie Token-Kosten.',
            },
            {
              id: 'b',
              label: 'Lediglich darum bitten, alle PDFs vorher zu komprimieren, damit sie kleiner sind.',
              rationale:
                'Dateigröße in Megabyte ist irrelevant — entscheidend ist die Token-Zahl und die gezielte Relevanz der Textstellen.',
            },
            {
              id: 'c',
              label:
                'Auf Context Rot (Lost in the Middle) und Kosten hinweisen: Erst die wenigen relevanten Abschnitte auswählen, statische Regeln cachen.',
              rationale:
                'Gute Architektur vereint gezielte Vorauswahl für Qualität mit Prompt Caching für niedrige Stückkosten.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'B2-DLG-2',
          speakerRole: 'Lead Developer',
          statement:
            '„Seit dem Wechsel auf das neue Reasoning-Modell ist unsere monatliche API-Rechnung um das Dreifache gestiegen — dabei sind unsere Antworten genauso kurz geblieben.“',
          options: [
            {
              id: 'a',
              label: 'Sofort einen anderen Cloud-Anbieter beauftragen, ohne die Token-Abrechnung anzusehen.',
              rationale:
                'Ohne Ursachenanalyse auf Output- vs. Thinking-Tokens wiederholt sich dasselbe Problem beim nächsten Anbieter.',
            },
            {
              id: 'b',
              label:
                'Prüfen lassen, wie viele versteckte Thinking/Reasoning Tokens je Anfrage abgerechnet werden — und Standardfälle zurück auf ein schnelles Modell routen.',
              rationale:
                'Interne Denkschritte zählen als teure Output-Tokens; Model-Routing reserviert Reasoning für wirklich knifflige Fälle.',
            },
            {
              id: 'c',
              label: 'Den System-Prompt kürzen, da dieser sicher der Hauptkostentreiber ist.',
              rationale:
                'Wenn die Rechnung sprunghaft steigt bei identischer Eingabe, sind fast immer teure Output-/Thinking-Tokens die Ursache.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'B2-DLG-3',
          speakerRole: 'Prompt-Entwicklerin',
          statement:
            '„Ich habe Temperature für die Extraktion von Kündigungsfristen auf 0,8 gelassen, damit die Zusammenfassungen flüssiger und weniger steif klingen.“',
          options: [
            {
              id: 'a',
              label:
                'Extraktion und Formulierung trennen: harte Fristdaten bei Temperature 0,0–0,2 ziehen, erst einen optionalen Schreibstil-Schritt höher drehen.',
              rationale:
                'Hohe Temperatur steigert das Risiko erfundener Daten bei Faktenfeldern — für Verträge braucht es strikte Präzision.',
            },
            {
              id: 'b',
              label: 'Temperature auf 1,0 erhöhen, weil moderne Modelle bei Kreativität intelligenter antworten.',
              rationale:
                'Vergrößert die Streuung und erhöht Halluzinationen bei Zahlen, Fristen und Klauseln massiv.',
            },
            {
              id: 'c',
              label: 'Top-P abschalten und Temperature unverändert lassen, damit alle Formulierungen abwechslungsreich bleiben.',
              rationale:
                'Abwechslung ist bei Vertragsdaten ein Fehlerbild, kein Qualitätsmerkmal.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'b2-transformer',
        title: 'Attention Is All You Need',
        authorsOrOrg: 'Vaswani et al.',
        year: '2017',
        kind: 'paper',
        url: 'https://arxiv.org/abs/1706.03762',
        relevance:
          'Erklärt Self-Attention und die Scaled-Dot-Product-Softmax-Mechanik, auf der Kontextfenster und Temperatur-Steuerung aufbauen.',
        keyTakeaway:
          'Jedes Token interagiert per Attention-Gewichten mit allen anderen Tokens im Fenster — unnötiges Rauschen verwässert den Fokus.',
      },
      {
        id: 'b2-lost-in-middle',
        title: 'Lost in the Middle: How Language Models Use Long Contexts',
        authorsOrOrg: 'Liu et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2307.03172',
        relevance:
          'Belegt empirisch den U-förmigen Leistungsverlauf: Relevante Fakten in der Mitte langer Kontexte werden häufiger übersehen.',
        keyTakeaway:
          'Ein großes Kontextfenster ersetzt kein fokussiertes Retrieval — entscheidende Regeln gehören an den Anfang oder ans Ende.',
      },
      {
        id: 'b2-gemini-docs',
        title: 'Gemini API Documentation',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs',
        relevance:
          'Offizielle Referenz zu Token-Zählung, Kontextfenstern, Prompt Caching und Inferenz-Parametern wie Temperatur.',
        keyTakeaway:
          'Produktions-Pipelines messen reale Token-Zahlen vor dem Aufruf und trennen statische Präfixe für günstiges Prompt Caching.',
      },
    ],
  },
  {
    moduleId: 'B3',
    architectureSummary:
      'Damit KI-Ergebnisse sicher im ERP-, CRM- oder Ticketsystem landen, tauschen Systeme strukturierte Datenpakete über klare Programmierschnittstellen (REST-APIs) oder automatische Rückrufe (Webhooks) aus. Ein JSON Schema nach OpenAPI 3.1.1 wirkt dabei wie ein verbindlicher Liefervertrag: Es legt genau fest, welche Felder Pflicht sind, welche Datentypen oder Listenwerte gelten und dass fehlende Angaben ehrlich als leerer Wert (null) markiert werden. Fehlercodes wie HTTP 422 (inhaltlicher Vertragsfehler) und HTTP 429 (Überlastung/Rate-Limit) bestimmen, ob ein Vorgang korrigiert oder später sicher wiederholt werden darf — und ein Idempotency-Schlüssel schützt bei Wiederholungen zuverlässig vor Doppelbuchungen.',
    mustKnowTakeaways: [
      'REST API = gezielte Anfrage und Antwort („Hole Status“); Webhook = automatische Benachrichtigung („Sag mir Bescheid, wenn die PDF-Prüfung fertig ist“).',
      'HTTP 422 heißt „Daten verletzen den Vertrag“ — blindes Wiederholen hilft hier nie. HTTP 429 heißt „Zu viele Anfragen“ — hier hilft gestaffeltes Warten (Backoff-Retry).',
      'Ohne Idempotenz-Schlüssel kann ein einziger Netzwerk-Abbruch beim Retry zu einer doppelten Rechnung, Überweisung oder Bestellung im ERP führen.',
      'Ein fehlendes Datum muss im JSON explizit null sein — niemals ein erfundener Text wie „nächste Woche“.',
    ],
    devTranslations: [
      {
        devSays: '„Wir lösen das asynchron über REST API und Webhook.“',
        plainMeaning:
          'Die Anfrage wird per API gestartet; statt minutenlang die Leitung zu blockieren, schickt der Server nach Fertigstellung eine Nachricht an eine feste Rückruf-Adresse (Webhook).',
        businessImpact:
          'Hält Portale schnell und stabil, selbst wenn lange Vertragsprüfungen oder Lastspitzen auftreten — braucht aber klare Timeout- und Fehlerzustände.',
      },
      {
        devSays: '„Das Payload muss unserem JSON Schema / OpenAPI-Vertrag entsprechen.“',
        plainMeaning:
          'Eine maschinenlesbare Feldliste mit exakten Regeln (z. B. Betrag = positive Zahl, Währung = nur EUR/USD/CHF, Datum = JJJJ-MM-TT oder null).',
        businessImpact:
          'Macht die Übergabe zwischen KI, Fachbereich und ERP eindeutig prüfbar und erleichtert spätere Anbieterwechsel ohne Komplettumbau.',
      },
      {
        devSays: '„Bei HTTP 422 stoppen wir, bei 429 greifen Exponential Backoff Retries.“',
        plainMeaning:
          '422 meldet kaputte oder unvollständige Daten; 429 bittet wegen Überlastung um Pause. Backoff wartet vor jedem neuen Versuch länger (z. B. 1 s, 2 s, 4 s).',
        businessImpact:
          'Verhindert sowohl sinnlose Endlosschleifen (die Token-Geld verbrennen) als auch Totalausfälle während der Monatsabschluss-Spitze.',
      },
      {
        devSays: '„Der Buchungs-Endpunkt muss idempotent sein.“',
        plainMeaning:
          'Kommt derselbe Auftrag mit derselben eindeutigen ID (Idempotency-Key) versehentlich zweimal an, führt das System ihn nur genau einmal aus.',
        businessImpact:
          'Unverzichtbare Sicherheitsgurte gegen Doppelzahlungen, doppelte Tickets oder doppelt versendete Kunden-E-Mails.',
      },
    ],
    blueprint: {
      title: 'API- & Webhook-Sicherheitsvertrag zum ERP',
      filename: 'erp_webhook_contract.json',
      format: 'json',
      subtitle: 'Typischer Übergabevertrag mit Pflichtfeldern, Retry-Logik und Schutz vor Doppelbuchungen',
      code: `{
  "endpoint": "POST /api/v1/erp/invoice-drafts",
  "schemaVersion": "1.2.0",
  "requiredFields": {
    "invoiceId": "non_empty_string",
    "amount": "positive_number",
    "currency": ["EUR", "USD", "CHF"],
    "dueDate": "iso_date_or_null"
  },
  "idempotency": {
    "header": "Idempotency-Key",
    "deduplicationWindowHours": 48
  },
  "retryPolicy": {
    "retryOnStatus": [429, 503],
    "neverRetryOnStatus": [401, 422],
    "maxAttempts": 3,
    "backoff": "exponential"
  },
  "asyncCallback": "webhook_on_completion"
}`,
      annotations: [
        {
          label: 'requiredFields',
          explanation:
            'Verbindlicher Datenvertrag: Beträge müssen Zahlen sein, Währungen aus der festen Liste stammen und fehlende Daten ehrlich als null kommen.',
        },
        {
          label: 'idempotency',
          explanation:
            'Sorgt über einen 48-Stunden-Sperrschlüssel dafür, dass derselbe Beleg nach einem Netzwerkwackler nicht doppelt gebucht wird.',
        },
        {
          label: 'retryPolicy',
          explanation:
            'Trennung zwischen kurzfristiger Überlastung (429/503 -> max. 3 Versuche) und Vertrags-/Rechtefehler (401/422 -> sofort stoppen).',
        },
        {
          label: 'asyncCallback',
          explanation:
            'Längere Läufe melden sich per Webhook zurück, statt offene Verbindungen zum Absturz zu bringen.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Wie unterscheidet Ihre Schnittstelle inhaltliche Fehler (HTTP 422) von kurzfristigen Rate-Limits (HTTP 429) — und wo enden Retries?',
        goodAnswer:
          '422 stoppt sofort und meldet die fehlenden Felder an eine Prüf-Queue; 429 wiederholt höchstens 3-mal mit Exponential Backoff und Alerting.',
        redFlag:
          '„Wenn ein API-Aufruf fehlschlägt, versuchen wir es automatisch einfach weiter, bis er durchgeht.“',
      },
      {
        question:
          'Welcher Idempotency-Key schützt unsere Zielsysteme davor, dass ein Retry doppelte Buchungen oder Tickets erzeugt?',
        goodAnswer:
          'Jeder Vorgang trägt eine eindeutige Transaktions-ID im Header, die das ERP mindestens 24–48 Stunden gegen Mehrfachausführung sperrt.',
        redFlag:
          '„Doppelte Aufrufe sind sehr unwahrscheinlich, das fangen wir im Notfall manuell in der Buchhaltung ab.“',
      },
      {
        question:
          'Wie geht Ihr JSON Schema mit fehlenden Angaben in Dokumenten um — null oder Platzhaltertext?',
        goodAnswer:
          'Fehlende Pflichtangaben werden streng als null geliefert und eskaliert; das Modell darf niemals Daten raten oder „siehe Anhang“ eintragen.',
        redFlag:
          '„Das Schema ist komplett flexibel aus Textfeldern, dann bricht wenigstens keine Übertragung ab.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: API-Verträge & Ausfallsicherheit',
      description:
        'Teste in drei Integrationsgesprächen, wie sicher du Datenverträge, Fehlercodes und Idempotenz einforderst.',
      scenarios: [
        {
          id: 'B3-DLG-1',
          speakerRole: 'Integrations-Entwickler',
          statement:
            '„Damit nichts verloren geht, bauen wir einen globalen Retry ein: Jeder fehlgeschlagene Aufruf ans ERP — egal ob 422 oder 429 — wird bis zu zehmal neu geschickt.“',
          options: [
            {
              id: 'a',
              label:
                'Stoppen und trennen: Nur vorübergehende Fehler wie 429/503 dürfen begrenzt mit Backoff wiederholt werden; 422 (ungültige Daten) muss sofort eskaliert werden.',
              rationale:
                'Zehn blinde Retries bei 422 lösen keinen Datenfehler, sondern blockieren Queues und verbrennen sinnlos API-Budget.',
            },
            {
              id: 'b',
              label: 'Nur die Anzahl von zehn auf fünf reduzieren, sonst die Logik beibehalten.',
              rationale:
                'Auch fünf Wiederholungen eines inhaltlich defekten Datensatzes bleiben Verschwendung und verzögern die Fehlerbehebung.',
            },
            {
              id: 'c',
              label: 'Zustimmen, denn maximale Hartnäckigkeit erhöht die gefühlte Systemstabilität.',
              rationale:
                'Genau das Gegenteil passiert: Bei Lastspitzen verstärken blinde Retries den Ausfall („Retry Storm“).',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'B3-DLG-2',
          speakerRole: 'SAP-/ERP-Verantwortlicher',
          statement:
            '„Wenn Ihr KI-Dienst nach einem Timeout ein zweites Mal dieselbe Freigabe schickt, buchen wir die Erstattung im Zweifel zweimal — habt ihr einen Idempotency-Schutz?“',
          options: [
            {
              id: 'a',
              label: 'Antworten, dass moderne Cloud-Netzwerke praktisch keine Timeouts mehr verursachen.',
              rationale:
                'Netzwerkunterbrechungen sind im Betrieb Normalität; genau dafür existieren Idempotency-Standards.',
            },
            {
              id: 'b',
              label: 'Stattdessen vorschlagen, alle Beträge erst am Monatsende per Excel abzugleichen.',
              rationale:
                'Verzögert die Fehlererkennung massiv und zerstört den Automatisierungsvorteil.',
            },
            {
              id: 'c',
              label:
                'Ernst nehmen und gemeinsam einen eindeutigen Idempotency-Key pro Vorgang inkl. Sperrzeit definieren, bevor Retries scharfgeschaltet werden.',
              rationale:
                'Professionelle Antwort auf Augenhöhe: Sie verhindert reale finanzielle Doppelbuchungen technisch sauber.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'B3-DLG-3',
          speakerRole: 'KI-Lieferant',
          statement:
            '„Falls im PDF kein Fälligkeitsdatum steht, schreibt unser Modell einfach ‚unbekannt‘ ins Datumsfeld — dann klappt der API-Import ohne Abbruch.“',
          options: [
            {
              id: 'a',
              label: 'Akzeptieren, solange ein Mitarbeiter die Texte am Ende der Woche stichprobenartig liest.',
              rationale:
                'Freitext in einem Datumsfeld zerstört nachgelagerte Mahnläufe, Fälligkeitslisten und automatische Auswertungen.',
            },
            {
              id: 'b',
              label:
                'Ablehnen und auf echtes null (oder expliziten Eskalationsstatus) im JSON Schema bestehen, damit fehlende Daten maschinell sofort erkennbar sind.',
              rationale:
                'Ehrliche Leere (null) schlägt kreative Platzhalter — nachgelagerter Code kann darauf sauber verzweigen.',
            },
            {
              id: 'c',
              label: 'Das Modell anweisen, ersatzweise immer das heutige Datum plus 14 Tage einzutragen.',
              rationale:
                'Erzeugt stille Fehldaten ohne Beleg im Originaldokument — ein gravierendes Buchhaltungs- und Audit-Risiko.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 'b3-openapi',
        title: 'OpenAPI Specification v3.2.1',
        authorsOrOrg: 'OpenAPI Initiative',
        year: '2026',
        kind: 'standard',
        url: 'https://spec.openapis.org/oas/v3.2.1.html',
        relevance:
          'Industriestandard (Release Sept. 2026) zur maschinenlesbaren Beschreibung von REST-API-Endpunkten, Datentypen, Enums und Fehler-Antworten (voll kompatibel zu JSON Schema).',
        keyTakeaway:
          'Eindeutige Schemas bilden den gemeinsamen Vertrag zwischen Fachbereich, KI-Extraktion und Zielsystem-API.',
      },
      {
        id: 'b3-structured-output',
        title: 'Structured Outputs — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/structured-output',
        relevance:
          'Zeigt, wie JSON-Schemas direkt bei der Generierung erzwungen werden, um Freitext-Parsing und Formatfehler zu eliminieren.',
        keyTakeaway:
          'Native Schema-Bindung in der API ist deutlich robuster als bloße Höflichkeitsbitten im System-Prompt.',
      },
      {
        id: 'b3-openai-compat',
        title: 'OpenAI Compatibility — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/openai',
        relevance:
          'Demonstriert, wie einheitliche API-Verträge Anbieterwechsel ohne Umbau der nachgelagerten Geschäftslogik ermöglichen.',
        keyTakeaway:
          'Standardisierte API-Schnittstellen reduzieren Vendor Lock-in und vereinfachen Enterprise-Integrationen.',
      },
    ],
  },
  {
    moduleId: 'B4',
    architectureSummary:
      'Unternehmenswissen lässt sich über drei grundsätzlich verschiedene Wege anbinden: Ein System-Prompt schiebt kurze, stabile Regeln direkt in die Anfrage; RAG (Retrieval-Augmented Generation) zerlegt große Dokumentmengen in handliche Schnipsel (Chunks), übersetzt sie in Bedeutungs-Koordinaten (Embeddings) für eine Vektor-Datenbank und liefert nur passende, quellenbelegte Stellen an das Modell; Fine-Tuning (meist per schlankem LoRA/PEFT-Adapter) prägt dem Modell Stil, Tonfall oder feste Klassifikationsmuster direkt ein. Für sich ändernde Fakten wie Preise oder Richtlinien ist Fine-Tuning das falsche Werkzeug — nur RAG erlaubt sofortiges Aktualisieren und Löschen ohne teures Neutraining.',
    mustKnowTakeaways: [
      'Entscheidungsreihenfolge: Erst System-Prompt (klein & stabil), dann RAG (groß oder veränderlich mit Quellenpflicht), erst zuletzt Fine-Tuning (Stil/Muster bei hohem Volumen).',
      'Fine-Tuning (LoRA/PEFT) trainiert keine Tagespreise oder HR-Richtlinien ein — es lehrt verlässliche Form, Tonalität oder Klassifikation.',
      'RAG steht und fällt mit Chunking und Contextual Retrieval: Ohne erhaltenen Kontext (Dokumenttitel, Kapitel, Stand-Datum) verliert selbst das beste Modell den Faden.',
      'Löschbarkeit (DSGVO) und Stand-Genauigkeit sprechen klar für RAG, weil ein einzelner Index-Eintrag in Sekunden aktualisiert oder entfernt werden kann.',
    ],
    devTranslations: [
      {
        devSays: '„Wir speichern Embeddings unserer Dokumente in einer Vektor-Datenbank.“',
        plainMeaning:
          'Textabschnitte werden als Zahlenlisten (Koordinaten der Bedeutung) gespeichert, sodass „Passwort vergessen“ auch den Artikel „SSO-Reset“ findet.',
        businessImpact:
          'Ermöglicht sinnverwandte Suche über zehntausende Dokumente — braucht aber klare Pflegeprozesse, damit veraltete Texte wieder rausfliegen.',
      },
      {
        devSays: '„Unser Chunking zerlegt die PDFs in 400-Token-Häppchen mit Überlappung.“',
        plainMeaning:
          'Lange Dokumente werden in kleine Such-Schnipsel zerschnitten, damit nicht ganze Handbücher ins Antwortfenster geladen werden müssen.',
        businessImpact:
          'Schlecht gesetzte Schnitte trennen Tabellen von Überschriften oder Ausnahmen vom Grundsatz — ein Hauptgrund für halluzinierte Richtlinien-Antworten.',
      },
      {
        devSays: '„Statt Full Fine-Tuning nutzen wir LoRA / PEFT.“',
        plainMeaning:
          'Das riesige Basismodell bleibt unangetastet; trainiert wird nur ein winziger, aufsteckbarer Adapter für Stil oder Spezialklassifikation.',
        businessImpact:
          'Senkt Trainings- und Hosting-Kosten drastisch und erlaubt getrennte Adapter pro Aufgabe — ersetzt aber weiterhin keine Wissensdatenbank.',
      },
      {
        devSays: '„Mit Contextual Retrieval reichern wir jeden Chunk vor der Indizierung an.“',
        plainMeaning:
          'Vor jedem Schnipsel wird automatisch ein kurzer Kontext-Satz gespeichert (z. B. „Aus Lieferantenvertrag Nordwind 2026, Abschnitt Haftung“).',
        businessImpact:
          'Reduziert Suchfehler deutlich, weil isolierte Zahlen oder Ausnahmeklauseln endlich eindeutig einem Dokument und Jahr zugeordnet bleiben.',
      },
    ],
    blueprint: {
      title: 'Wissensarchitektur-Richtlinie (Prompt vs. RAG vs. LoRA)',
      filename: 'knowledge_access_strategy.json',
      format: 'json',
      subtitle: 'Legt fest, welche Wissensart über Prompt, RAG oder Fine-Tuning bedient wird',
      code: `{
  "knowledgePolicy": "prompt_first_then_rag_then_lora",
  "systemPrompt": {
    "maxTokens": 8000,
    "minStabilityDays": 30
  },
  "ragPipeline": {
    "chunkSizeTokens": 400,
    "chunkOverlapTokens": 60,
    "contextualRetrievalPrefix": true,
    "vectorStore": "managed_eu_vector_db",
    "requireSourceCitations": true
  },
  "fineTuning": {
    "method": "lora_peft",
    "allowedFor": ["brand_tone", "high_volume_classification"],
    "forbiddenFor": ["volatile_facts", "pricing", "hr_policies"]
  }
}`,
      annotations: [
        {
          label: 'systemPrompt',
          explanation:
            'Kleine, stabile Regelwerke (unter 8.000 Tokens, selten geändert) gehören direkt — und per Caching extrem günstig — in den System-Prompt.',
        },
        {
          label: 'ragPipeline.chunkSizeTokens & overlap',
          explanation:
            'Sorgt für handliche Schnipsel mit Überlappung, damit Sätze an Schnittkanten nicht auseinandergerissen werden.',
        },
        {
          label: 'contextualRetrievalPrefix',
          explanation:
            'Hängt Herkunft, Titel und Stand-Datum an jeden Chunk — verhindert verwechselte Zahlen aus verschiedenen Verträgen.',
        },
        {
          label: 'fineTuning.forbiddenFor',
          explanation:
            'Verbietet das Einbacken veränderlicher Fakten ins Modellgewicht; LoRA bleibt reserviert für Stil und hochvolumige Kategorisierung.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Warum reicht für diesen Anwendungsfall kein System-Prompt oder RAG — welchen konkreten Stil- oder Volumengrund gibt es für Fine-Tuning?',
        goodAnswer:
          'Dynamische Fakten liegen in RAG; ein schlanker LoRA-Adapter wird erst dann geprüft, wenn wir einen festen Tonfall oder 500.000 Klassifikationen/Monat vergünstigen wollen.',
        redFlag:
          '„Wir trainieren einfach alle eure Unternehmens-PDFs direkt ins Modell ein, dann weiß es alles auswendig.“',
      },
      {
        question:
          'Wie sind Ihre PDFs und Tabellen geschnitten (Chunking) — und bleibt durch Contextual Retrieval klar, zu welchem Dokument und Jahr ein Abschnitt gehört?',
        goodAnswer:
          'Tabellen bleiben intakt, Chunks haben Kontext-Präfixe (Dokument, Kapitel, Stand-Datum) und jede Antwort zitiert die Fundstelle.',
        redFlag:
          '„Wir schneiden pauschal alle 500 Zeichen ab und schieben alles in die Vektor-Datenbank.“',
      },
      {
        question:
          'Wie schnell ist ein korrigierter Preis oder ein DSGVO-gelöschtes Dokument garantiert nicht mehr über den Assistenten abrufbar?',
        goodAnswer:
          'Per automatischem Re-Indexing und sofortigem Löschen in der Vektor-Datenbank binnen Minuten — ohne Modell-Neutraining.',
        redFlag:
          '„Das fließt beim nächsten quartalsweisen Modell-Update mit ein.“',
      },
    ],
    dialogueCheck: {
      title: 'Meeting-Check: Prompt, RAG & Fine-Tuning',
      description:
        'Wähle in drei typischen Architektur-Debatten die technisch und wirtschaftlich sauberste Linie.',
      scenarios: [
        {
          id: 'B4-DLG-1',
          speakerRole: 'Vertriebsleiter (KI-Agentur)',
          statement:
            '„Für euren internen Vertriebs-Bot feintunen wir ein eigenes Modell auf alle Produktkataloge und Tagespreislisten — dann bekommt ihr die perfekte Firmen-KI.“',
          options: [
            {
              id: 'a',
              label: 'Sofort beauftragen, da ein eigenes feingetuntes Modell professioneller wirkt als RAG.',
              rationale:
                'Führt zu veralteten Preisen, fehlenden Quellenzitaten und enormen Neutrainingskosten bei jeder Sortimentsänderung.',
            },
            {
              id: 'b',
              label:
                'Auf RAG mit Quellenpflicht und Tages-Aktualisierung umschwenken; Fine-Tuning (z. B. LoRA) höchstens später für einheitliche Tonalität erwägen.',
              rationale:
                'Tagesaktuelle Fakten gehören in einen austauschbaren Index, nicht fest in die Modellgewichte.',
            },
            {
              id: 'c',
              label: 'Statt Fine-Tuning alle Tagespreislisten ungekürzt in jeden einzelnen System-Prompt kopieren.',
              rationale:
                'Bei großen Katalogen sprengt das Kontextbudget, Aufmerksamkeit und Kosten; dafür ist RAG gebaut.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'B4-DLG-2',
          speakerRole: 'Backend-Entwickler',
          statement:
            '„Unsere Vektor-Datenbank findet oft den falschen Absatz: In den Chunks steht nur ‚14 Tage Frist‘, aber nicht mehr, ob das für Wartung oder Kündigung gilt.“',
          options: [
            {
              id: 'a',
              label: 'Einfach ein doppelt so großes, teureres Sprachmodell einkaufen.',
              rationale:
                'Ein größeres Modell kann eine fehlende Zuordnung im Such-Schnipsel nicht herbeizaubern.',
            },
            {
              id: 'b',
              label: 'Die Chunk-Größe auf 50 Zeichen halbieren, damit die Suche präziser wird.',
              rationale:
                'Noch kleinere Schnipsel zerstören den umgebenden Kontext erst recht.',
            },
            {
              id: 'c',
              label:
                'Chunking überarbeiten und Contextual Retrieval einführen: Dokumenttitel, Kapitel und Stand-Datum werden jedem Chunk vorab vorangestellt.',
              rationale:
                'Löst die Ursache an der Datenaufbereitung und senkt Fehltreffer meist dramatisch günstiger als ein Modellwechsel.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'B4-DLG-3',
          speakerRole: 'Fachbereich Marketing',
          statement:
            '„Wir wollen unseren 3-seitigen Markenleitfaden abrufbar machen — unsere IT schlägt dafür direkt ein komplettes RAG-Projekt mit Vektor-Datenbank vor.“',
          options: [
            {
              id: 'a',
              label:
                'Hinterfragen und schlanker starten: Drei stabile Seiten (~2.400 Tokens) passen günstig und fehlerfrei direkt in den System-Prompt mit Caching.',
              rationale:
                'Vermeidet unnötige Infrastruktur, Wartungskosten und mögliche Suchfehler bei einem winzigen Regelwerk.',
            },
            {
              id: 'b',
              label: 'Ein Full Fine-Tuning beauftragen, damit das Modell die drei Seiten garantiert verinnerlicht.',
              rationale:
                'Völlig überdimensioniert und bei jeder Marken-Anpassung unnötig aufwendig.',
            },
            {
              id: 'c',
              label: 'Ohne Rückfrage die Vektor-Datenbank freigeben, damit die Architektur „future-proof“ aussieht.',
              rationale:
                'Over-Engineering bindet Budget und Teamkapazität, bevor überhaupt echter Nutzen gemessen wurde.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'b4-rag',
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        authorsOrOrg: 'Lewis et al.',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.11401',
        relevance:
          'Das Grundlagenpaper zu RAG: koppelt ein generatives Modell an einen nicht-parametrischen Index für aktuelle, quellenbelegte Antworten.',
        keyTakeaway:
          'Wissen lässt sich ohne teures Neutraining austauschen, korrigieren und auf Quellen zurückführen.',
      },
      {
        id: 'b4-lora',
        title: 'LoRA: Low-Rank Adaptation of Large Language Models',
        authorsOrOrg: 'Hu et al.',
        year: '2021',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2106.09685',
        relevance:
          'Zeigt, wie sich große Modelle durch kleine Low-Rank-Adaptermatrizen mit einem Bruchteil des Rechenaufwands spezialisieren lassen.',
        keyTakeaway:
          'Fine-Tuning wird erst über Adapter wie LoRA wirtschaftlich, bleibt aber auf Stil und stabile Muster fokussiert.',
      },
      {
        id: 'b4-contextual-retrieval',
        title: 'Introducing Contextual Retrieval',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        relevance:
          'Belegt, wie Kontext-Präfixe je Chunk in Kombination mit BM25 und Embeddings die Abruffehler im RAG erheblich senken.',
        keyTakeaway:
          'Moderne RAG-Qualität entsteht nicht allein durch das LLM, sondern durch kontextreiche Aufbereitung vor der Indizierung.',
      },
      {
        id: 'b4-peft',
        title: 'PEFT: Parameter-Efficient Fine-Tuning Documentation',
        authorsOrOrg: 'Hugging Face',
        year: '2026',
        kind: 'docs',
        url: 'https://huggingface.co/docs/peft/index',
        relevance:
          'Praxisnahe Dokumentation für Adapter-Verfahren wie LoRA und QLoRA zum kosteneffizienten Spezialtraining von Open-Weight-Modellen.',
        keyTakeaway:
          'Kleine angepasste Adapter lassen sich je Mandant oder Aufgabe versioniert laden, ohne das Basismodell zu duplizieren.',
      },
    ],
  },
];
