import type { CurriculumModule } from '../types.js';

export const TIER_0_MODULES: CurriculumModule[] = [
  {
    id: 'B1',
    tier: 0,
    tierLabel: 'Tier 0 · Grundlagen ohne Vorwissen',
    title: 'Klassische Software vs. KI — Deterministisch vs. Probabilistisch',
    shortTitle: 'Software vs. KI',
    subtitle: 'Warum ein Taschenrechner immer gleich rechnet, ein Sprachmodell aber schätzt — und was das für Projekte bedeutet.',
    durationMinutes: 18,
    prerequisites: [],
    layout: { x: 340, y: 0 },
    labId: 'code-or-ai',
    labTitle: 'Mini-Lab: „Code, ML oder KI?“-Schnelltrainer',
    plainExplanation: [
      'Klassische Unternehmenssoftware (wie Buchhaltung, Urlaubsantrag oder Tabellenkalkulation) folgt festen Wenn-Dann-Regeln. Gibt man exakt dieselben Zahlen ein, kommt an jedem Wochentag zu jeder Uhrzeit auf die Nachkommastelle dasselbe Ergebnis heraus. Fachleute nennen das deterministisch.',
      'Moderne Sprachmodelle (Large Language Models, kurz LLMs) funktionieren grundlegend anders: Sie rechnen keine festen Formeln nach, sondern schätzen anhand von Milliarden gelesener Texte, welche Fortsetzung am wahrscheinlichsten sinnvoll klingt. Sie arbeiten probabilistisch — also wahrscheinlichkeitsbasiert.',
      'Für Projektmanagerinnen und Transformation Leads ist genau diese Trennlinie der wichtigste Hebel: Alles, was sich eindeutig berechnen, prüfen oder buchen lässt, gehört in klassischen Code. Alles, was unstrukturierte Sprache verstehen, zusammenfassen oder einordnen muss, gehört zur KI — eingerahmt von klaren Kontrollen.',
      'Ebenso wichtig ist die grobe KI-Landkarte selbst: Nicht jede KI ist ein Sprachmodell. Für reine Zahlenprognosen, Kündigungs-Scores oder Betrugserkennung auf strukturierten Tabellendaten ist klassisches Machine Learning (Predictive AI) meist viel günstiger, genauer und erklärbarer als ein LLM. Deep Learning und multimodale Modelle erschließen zusätzlich Bilder, Scans, Audio und Video, während Agentic AI Werkzeuge über mehrere Schritte steuert.',
    ],
    analogy: {
      title: 'Taschenrechner vs. erfahrene Redakteurin',
      description:
        'Ein Taschenrechner (deterministisch) liefert bei 1.250 × 1,19 immer exakt 1.487,50. Eine Redakteurin (probabilistisch) fasst einen unordentlichen Kundenbrief glänzend zusammen — formuliert den Brief aber beim zweiten Versuch leicht anders und muss bei Beträgen selbst nachrechnen.',
    },
    keyTerms: ['deterministisch', 'klassisches-ml', 'llm', 'halluzination'],
    framework: {
      title: 'Die 4-Fragen-Weiche: Code, Klassisches ML, LLM oder Hybrid?',
      summary: 'Bevor ein KI-Projekt genehmigt wird, trennt ein kurzes Screening feste Regeln, Zahlenprognosen und Spracharbeit.',
      pillars: [
        {
          title: '1. Ist die Regel vollständig aufschreibbar?',
          description: 'Wenn alle Bedingungen als klare Tabelle oder Wenn-Dann-Liste vorliegen (z. B. Skontofrist, MwSt., Freigabegrenze), ist klassischer Code schneller, günstiger und zu 100 % prüfbar.',
          pmTakeaway: 'Niemals ein LLM einsetzen, um feste Geschäftsregeln zu „erraten“.',
        },
        {
          title: '2. Geht es um Zahlenprognosen auf Tabellendaten?',
          description: 'Bei Absatzplanung, Kundenabwanderung (Churn) oder Betrugs-Scores auf strukturierten Tabellen schlägt klassisches Machine Learning (Predictive AI) jedes Sprachmodell bei Kosten und Genauigkeit.',
          pmTakeaway: 'Für strukturierte Zahlen-Vorhersagen klassisches ML wählen — kein LLM.',
        },
        {
          title: '3. Ist der Input unscharf, sprachlich oder multimodal?',
          description: 'Bei freien E-Mails, PDF-Angeboten, Gesprächsnotizen, Scans oder Audio-Transkripten erzeugt Generative AI bzw. ein LLM echten Zeitgewinn durch Strukturierung.',
          pmTakeaway: 'GenAI genau dort platzieren, wo unstrukturierte Sprache oder Dokumente in Struktur übersetzt werden.',
        },
        {
          title: '4. Hybrid-Sandwich bauen',
          description: 'Vor und nach der KI prüft klassischer Code Pflichtfelder, Summen und Berechtigungen. Die KI arbeitet als Sprachübersetzer in der Mitte, nicht als alleiniger Entscheider.',
          pmTakeaway: 'Deterministische Leitplanken sichern probabilistische KI-Schritte ab.',
        },
      ],
    },
    workedExample: {
      title: 'Rechnungseingang im Einkauf sauber aufteilen',
      context: 'Ein Mittelständler erhält 1.800 Lieferanten-E-Mails im Monat mit angehängten PDFs in unterschiedlichstem Layout.',
      steps: [
        {
          stepNumber: 1,
          title: 'Sprach- und Layout-Vielfalt erkennen (KI)',
          detail: 'Die E-Mail und der PDF-Text werden von einem LLM gelesen, um Lieferant, Bestellnummer, Positionen und Zahlungsziel in ein klares Feld-Schema zu übersetzen.',
          artifact: 'Input: Freitext-E-Mail + unstrukturiertes PDF -> KI-Extraktion',
        },
        {
          stepNumber: 2,
          title: 'Mathematik & Dubletten prüfen (Klassischer Code)',
          detail: 'Ein klassisches Skript rechnet Netto + MwSt. = Brutto exakt nach und prüft im ERP, ob die Rechnungsnummer schon existiert.',
          artifact: 'If (Math.abs(netto * 1.19 - brutto) > 0.01) -> Stopp & Markierung',
        },
        {
          stepNumber: 3,
          title: 'Freigabegrenze anwenden (Klassischer Code)',
          detail: 'Liegt der Betrag unter 500 € und passt zur Bestellung, erfolgt automatische Buchung. Über 500 € geht der Vorgang an die Kostenstellenleitung.',
          artifact: 'Deterministische Policy-Regel statt KI-Bauchgefühl',
        },
        {
          stepNumber: 4,
          title: 'Ergebnis messen',
          detail: '0 Rechenfehler durch die KI, weil sie gar nicht selbst rechnet — und 72 % weniger manuelles Abtippen im Team.',
        },
      ],
    },
    praxisScenario: {
      title: 'Vertriebs-Vorstand fordert „KI für unsere Rabattfreigaben“',
      situation:
        'Im Lenkungsausschuss schlägt der Vertriebsleiter vor, einen KI-Chatbot entscheiden zu lassen, welcher Kunde 5 %, 12 % oder 20 % Rabatt erhält.',
      challenge:
        'Verdeckte Rabattlogik per Sprachmodell führt zu inkonsistenten Preisen, Compliance-Risiken bei Audits und schwer erklärbaren Ausreißern.',
      solution:
        'Du teilst den Prozess: Ein LLM fasst die Kundensituation aus CRM-Notizen und E-Mails strukturiert zusammen (z. B. Vertragslaufzeit, Wettbewerbsdruck, Volumen), die eigentliche Rabatt-Matrix bleibt deterministisch im Regelwerk des ERP.',
    },
    antiPatterns: [
      {
        title: 'KI-Hammer für jeden Nagel',
        symptom: 'Man lässt ein LLM Datumsformate umrechnen, Summen addieren oder CSV-Spalten sortieren.',
        fix: 'Rechnen, Sortieren und Validieren strikt an klassischen Code oder Tabellenregeln übergeben.',
      },
      {
        title: '100-%-Erwartung ohne Prüfnetz',
        symptom: 'Fachbereiche erwarten, dass ein Sprachmodell „wie Excel immer exakt dasselbe“ liefert.',
        fix: 'Bereits im Kick-off Wahrscheinlichkeit, Fehlerquote und den notwendigen Kontrollschritt transparent vereinbaren.',
      },
    ],
    drills: [
      {
        id: 'B1-D1',
        question: 'Welche Aufgabe sollte im Projekt eindeutig klassischer deterministischer Code statt eines LLM übernehmen?',
        context: 'Du planst die Automatisierung der Reisekostenabrechnung für 600 Mitarbeitende.',
        options: [
          {
            id: 'a',
            label: 'Prüfen, ob die Verpflegungspauschale bei 14 Stunden Abwesenheit exakt 14 € oder 28 € beträgt.',
            rationale: 'Richtig! Gesetzliche Pauschalen und Stundenstaffeln sind eindeutige Wenn-Dann-Regeln — klassischer Code prüft das zu 100 % verlässlich und kostenlos.',
          },
          {
            id: 'b',
            label: 'Unstrukturierte Beleg-Scans aus fünf verschiedenen Ländern in Kategorien wie „Hotel“, „Bahn“ oder „Bewirtung“ vorsortieren.',
            rationale: 'Nicht optimal für starren Code: Unterschiedliche Sprachen und Layouts sind typische Stärken von KI/OCR.',
          },
          {
            id: 'c',
            label: 'Aus einer freien Projektbeschreibung zusammenfassen, warum die Reise geschäftlich notwendig war.',
            rationale: 'Textverständnis und Zusammenfassung sind klassische LLM-Aufgaben.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Feste Regeln und Gesetze gehören in deterministischen Code; unscharfe Texte in die KI.',
      },
      {
        id: 'B1-D2',
        question: 'Ein Fachbereichsleiter bemängelt: „Gestern hat die KI die E-Mail anders formuliert als heute — ist das System kaputt?“ Wie ordnest du das richtig ein?',
        options: [
          {
            id: 'a',
            label: 'Ja, jedes Enterprise-System muss bei gleichem Input exakt denselben Wortlaut liefern.',
            rationale: 'Falsch. Bei generativen Sprachmodellen ist Variation ein Merkmal probabilistischer Textgenerierung, kein Bug an sich.',
          },
          {
            id: 'b',
            label: 'Sprachmodelle arbeiten probabilistisch: Leichte Wortvariation ist normal. Wo wir exakte Wiederholbarkeit brauchen, steuern wir über Strukturvorgaben und Code-Prüfungen.',
            rationale: 'Genau richtig! Du erklärst den Unterschied verständlich und nennst sofort die technische Leitplanke (Schema + Code-Check).',
          },
          {
            id: 'c',
            label: 'Wir sollten dem Modell einfach verbieten, Wörter zu verändern, dann wird es zu Excel.',
            rationale: 'Zu kurz gedacht: Selbst bei Temperatur 0 bleiben LLMs probabilistische Schätzmaschinen und ersetzen keine deterministische Logik.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Probabilistik managen heißt: Variation dort zulassen, wo Sprache hilft, und dort begrenzen, wo Prozesse Verlässlichkeit fordern.',
      },
    ],
    practiceTask: {
      title: 'Prozess-Triage für dein eigenes Projekt',
      scenario: 'Dein Bereich möchte den monatlichen Kunden-Onboarding-Prozess beschleunigen (freie Begrüßungs-E-Mails, Vertrags-PDFs, Bonitätsgrenze, Willkommens-Checkliste).',
      prompt:
        'Zerlege diesen Prozess in einem kurzen Management-Memo (5–8 Sätze) in mindestens 2 deterministische Code-Schritte und mindestens 2 probabilistische KI-Schritte — inklusive Begründung, warum die Aufteilung Risiken senkt.',
      placeholder:
        'Beispiel-Struktur:\n1. KI-Schritte (probabilistisch): ...\n2. Klassische Code-Schritte (deterministisch): ...\n3. Warum diese Kombination Fehler verhindert: ...',
      successCriteria: [
        'Mindestens 2 konkrete Aufgaben klar als probabilistische KI-Aufgabe (z. B. PDF/E-Mail-Text verstehen) benannt',
        'Mindestens 2 konkrete Aufgaben klar als deterministische Code-Aufgabe (z. B. Bonitätsgrenze, Pflichtfelder, Summen) benannt',
        'Explizite Begründung zur Risikosenkung / Kontrollierbarkeit (z. B. keine Rechenfehler, klare Prüfung)',
        'Verständliche Management-Sprache ohne unnötiges Tech-Kauderwelsch',
      ],
      sampleSolution:
        'Für das Kunden-Onboarding trennen wir strikt zwischen Sprachverstehen (KI) und Geschäftsregeln (Code):\n\n1. KI-Schritte (probabilistisch): (a) Auslesen unstrukturierter Kunden-E-Mails und unterschiedlicher Vertrags-PDFs in ein einheitliches Feld-Schema (Ansprechpartner, Sonderwünsche, Startdatum); (b) Entwurf einer personalisierten Willkommens-Mail anhand des Kundensegments.\n2. Klassische Code-Schritte (deterministisch): (a) Exakte Prüfung von Pflichtfeldern, USt-IdNr.-Format und Bonitätsgrenzen (z. B. Kreditlimit > 25.000 € -> automatische Weiterleitung an Finance); (b) Anlegen des Kundenkontos im ERP und Start der festen Onboarding-Checkliste.\n\nNutzen: Die KI übernimmt die zeitraubende Lesearbeit bei Textvielfalt, trifft aber keine verbindlichen Finanz- oder Freigabeentscheidungen. So sinkt die Durchlaufzeit, während Compliance und Rechengenauigkeit zu 100 % erhalten bleiben.',
      evaluationKeywords: [
        'deterministisch',
        'probabilistisch',
        'code',
        'pflichtfeld',
        'bonität',
        'grenze',
        'pdf',
        'mail',
        'risiko',
        'prüfung',
      ],
    },
  },
  {
    id: 'B2',
    tier: 0,
    tierLabel: 'Tier 0 · Grundlagen ohne Vorwissen',
    title: 'Wie ein Sprachmodell (LLM) tickt — Tokens, Kontextfenster, Temperatur & Halluzinationen',
    shortTitle: 'LLM-Mechanik',
    subtitle: 'Warum KI in Wortteilen rechnet, einen begrenzten Schreibtisch hat und manchmal überzeugend falsch liegt.',
    durationMinutes: 20,
    prerequisites: ['B1'],
    layout: { x: 160, y: 165 },
    labId: 'token-temp',
    labTitle: 'Mini-Lab: Live Token- & Temperatur-Explorer',
    plainExplanation: [
      'Ein Sprachmodell liest keine ganzen Sätze auf einen Schlag wie ein Mensch und speichert keine Fakten wie ein Lexikon. Es zerlegt jeden Text in kleine Bausteine namens Tokens (oft Wortteile oder Silben). Danach berechnet es Baustein für Baustein, welches Token als Nächstes statistisch am besten passt.',
      'Alles, was das Modell gleichzeitig im Blick behalten kann — deine Anweisung, beigelegte Dokumente und seine eigene Antwort — muss in das sogenannte Kontextfenster passen. Ist dieses Arbeitsgedächtnis zu voll, verliert das Modell leichter Details aus der Mitte.',
      'Mit der Temperatur stellt man ein, wie mutig oder konservativ die Wortwahl ist: Niedrige Werte (0,0–0,2) halten das Modell eng an der wahrscheinlichsten Antwort, hohe Werte (0,8+) fördern kreative Formulierungen. Und weil ein LLM auf Plausibilität trainiert ist, entstehen Halluzinationen immer dann, wenn ihm verlässliche Fakten im Kontext fehlen.',
      'Hinzu kommen zwei wichtige Steuerhebel für Leistung und Budget: Moderne Reasoning-/Thinking-Modelle nehmen sich vor der Antwort explizit interne Denkzeit (Test-Time Compute) für komplexe Logik — kosten dadurch aber mehr Output-Tokens und Latenz, weshalb kluge Systeme per Model-Routing leichte Aufgaben an schnelle Standard-Modelle leiten. Gleichzeitig senkt Prompt Caching Kosten und Wartezeit um 50–90 %, indem wiederkehrende System-Prompts oder Regelwerke beim Anbieter zwischengespeichert werden.',
    ],
    analogy: {
      title: 'Schreibtischgröße & Kreativitäts-Regler',
      description:
        'Das Kontextfenster ist die Fläche deines Schreibtischs: Liegen 300 Seiten Akten darauf, übersiehst du schnell den wichtigen Absatz auf Seite 142. Die Temperatur entscheidet, ob am Tisch ein strenger Revisor (0,1) oder ein Brainstorming-Coach (0,9) sitzt.',
    },
    keyTerms: ['token', 'context-window', 'context-rot', 'temperatur', 'halluzination', 'reasoning-modelle', 'prompt-caching', 'batch-api', 'llm'],
    framework: {
      title: 'Die 5 Stellhebel für verlässliche & wirtschaftliche LLM-Ergebnisse',
      summary: 'Wer Tokens, Kontext, Temperatur, Faktenbasis und Modellwahl aktiv steuert, vermeidet 80 % typischer Qualitäts- und Kostenprobleme.',
      pillars: [
        {
          title: 'Tokens steuern direkt Kosten & Tempo',
          description: 'Deutsche Fachbegriffe und lange Listen verbrauchen viele Tokens. Knappe, klare Eingaben sparen Budget und senken die Antwortzeit.',
          pmTakeaway: 'Nie ganze 80-Seiten-PDFs ungefiltert mitschicken, wenn 2 Seiten reichen.',
        },
        {
          title: 'Kontextfenster gezielt entlasten',
          description: 'Je weniger Rauschen auf dem „Schreibtisch“ liegt, desto präziser folgt das Modell den wichtigen Regeln.',
          pmTakeaway: 'Relevanz schlägt schiere Textmenge (Quality over Context Size).',
        },
        {
          title: 'Temperatur nach Aufgabe wählen',
          description: 'Extraktion, Klassifikation und Datenabgleich laufen bei Temperatur 0,0–0,2; Text-Brainstorming bei 0,6–0,8.',
          pmTakeaway: 'Analyse-Workflows niemals auf Standard-Kreativ-Temperatur lassen.',
        },
        {
          title: 'Halluzinationen nicht wegwünschen, sondern absichern',
          description: 'Das Modell braucht eine Erlaubnis zum „Ich weiß es nicht“ plus echte Quellen — nie blindes Vertrauen.',
          pmTakeaway: 'Quellenpflicht und Negativ-Option („Falls unklar: null melden“) verankern.',
        },
        {
          title: 'Modellklasse (Fast vs. Reasoning) & Prompt Caching wählen',
          description: 'Routine-Klassifikation auf günstigen Fast-Modellen fahren, Reasoning-Modelle nur für harte Logik zuschalten und wiederkehrenden System-Kontext cachen.',
          pmTakeaway: 'Model-Routing + Caching halbieren oft die laufende API-Rechnung ohne Qualitätsverlust.',
        },
      ],
    },
    workedExample: {
      title: 'Warum der Vertragscheck im Pilotprojekt halluzinierte',
      context: 'Ein Rechts-Assistent sollte Kündigungsfristen aus 120-seitigen Rahmenverträgen zusammenfassen.',
      steps: [
        {
          stepNumber: 1,
          title: 'Fehlerdiagnose: Überfüllter Schreibtisch',
          detail: 'Das Team lud komplette Anhänge samt AGB, Preislisten und Werbebroschüren ins Kontextfenster (ca. 65.000 Tokens).',
        },
        {
          stepNumber: 2,
          title: 'Fehlkonfiguration der Temperatur',
          detail: 'Die Temperatur stand auf 0,8 — bei fehlender Sonderklausel erfand das Modell eine „branchenübliche Frist von 3 Monaten zum Quartalsende“.',
        },
        {
          stepNumber: 3,
          title: 'Gezielte Korrektur',
          detail: 'Nur die Abschnitte „Laufzeit & Kündigung“ werden geladen (~2.200 Tokens), Temperatur auf 0,1 gesenkt, Quellen-Zitat mit Seitenzahl erzwungen.',
        },
        {
          stepNumber: 4,
          title: 'Messbares Resultat',
          detail: 'Token-Kosten fallen um 94 %, die Halluzinationsrate sinkt im Testset von 18 % auf unter 1 %.',
        },
      ],
    },
    praxisScenario: {
      title: 'HR-Chatbot erfindet Sonderurlaubsregeln',
      situation:
        'Nach dem Start eines internen HR-Bots behauptet dieser gegenüber einer Mitarbeiterin, es gebe „5 Tage bezahlten Umzugsurlaub“ — eine Regel, die gar nicht existiert.',
      challenge:
        'Das Modell hatte eine veraltete PDF-Fassung und zu wenig Fokus im Kontext; bei Unsicherheit schloss es die Lücke mit Internet-Durchschnittswissen.',
      solution:
        'Temperatur auf 0,1 setzen, nur die aktuell freigegebene Betriebsvereinbarung einspielen und eine strikte Regel ergänzen: „Fehlt eine Information im Text, antworte exakt: Dazu liegt keine Regelung vor.“',
    },
    antiPatterns: [
      {
        title: '„Größeres Kontextfenster löst alles“',
        symptom: 'Man kippt ganze SharePoint-Ordner in eine Anfrage, weil das Modell 1 Million Tokens unterstützt.',
        fix: 'Relevante Abschnitte vorab gezielt herausfiltern; das reduziert Kosten, Latenz und Übersehen von Details.',
      },
      {
        title: 'Standard-Temperatur für Faktentreue',
        symptom: 'Dieselbe Chat-Einstellung wird für Marketingtexte und Finanzextraktion genutzt.',
        fix: 'Feste Profilvorgaben je Use Case definieren (Fakten/JSON = 0,0–0,2, Ideation = 0,7).',
      },
    ],
    drills: [
      {
        id: 'B2-D1',
        question: 'Du willst aus 500 Kundenbeschwerden exakt das Produkt, den Rechnungsbetrag und die Stimmung extrahieren. Welche Einstellung ist fachlich richtig?',
        options: [
          {
            id: 'a',
            label: 'Hohe Temperatur (0,9), damit das Modell kreative Kategorien findet.',
            rationale: 'Falsch. Hohe Temperatur sorgt für wechselnde Kategorienamen und unzuverlässige Datenextraktion.',
          },
          {
            id: 'b',
            label: 'Niedrige Temperatur (0,0–0,2) und klare Angabe, was bei fehlenden Werten ausgegeben werden soll.',
            rationale: 'Volltreffer! Niedrige Temperatur stabilisiert die Auswahl, und ein expliziter Fallback verhindert erfundene Beträge.',
          },
          {
            id: 'c',
            label: 'Alle 500 Beschwerden auf einmal in eine einzige Anfrage stecken.',
            rationale: 'Schlechte Idee: Das überlastet das Kontextfenster und erhöht die Fehlerquote in der Mitte drastisch.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Extraktion braucht niedrige Temperatur, Fokus im Kontext und klare „Nicht vorhanden“-Regeln.',
      },
      {
        id: 'B2-D2',
        question: 'Warum erklärt ein Sprachmodell eine völlig falsche Zahl oft im Brustton der Überzeugung?',
        options: [
          {
            id: 'a',
            label: 'Weil es auf sprachliche Plausibilität optimiert ist, nicht auf ein internes Wahrheits-Prüfgerät.',
            rationale: 'Richtig! Ein LLM wählt flüssige, glaubwürdig klingende Fortsetzungen — ohne externe Faktenprüfung merkt es selbst keinen Widerspruch.',
          },
          {
            id: 'b',
            label: 'Weil die Datenbank des Anbieters veraltet ist und nur neu gestartet werden muss.',
            rationale: 'Zu kurz gegriffen: Auch mit den neuesten Daten halluzinieren Modelle ohne Quellenbindung und Prüfmechanismen.',
          },
          {
            id: 'c',
            label: 'Weil deutsche Sätze mehr Tokens als englische brauchen.',
            rationale: 'Stimmt zwar für die Token-Anzahl, erklärt aber nicht die inhaltliche Halluzination.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Sprachliche Souveränität eines LLM ist niemals ein Beleg für faktische Wahrheit.',
      },
    ],
    practiceTask: {
      title: 'Briefing gegen Halluzinationen für einen Projekt-Piloten',
      scenario: 'Ein Einkaufsteam möchte mit einem LLM Lieferantenangebote auf versteckte Preisanpassungsklauseln prüfen, fürchtet aber erfundene Klauseln und explodierende Token-Kosten.',
      prompt:
        'Formuliere ein 4-Punkte-Konzept für den Pilotbetrieb, das gezielt auf Tokens, Kontextfenster, Temperatur und Halluzinationsschutz eingeht.',
      placeholder:
        '1. Umgang mit Tokens & Kosten: ...\n2. Steuerung des Kontextfensters: ...\n3. Temperatur-Wahl: ...\n4. Schutz gegen Halluzinationen: ...',
      successCriteria: [
        'Konkrete Maßnahme zur Begrenzung des Kontextfensters / Token-Verbrauchs (z. B. nur relevante Abschnitte statt Voll-PDF)',
        'Passender Temperatur-Bereich (0,0–0,2) mit kurzer Begründung',
        'Expliziter Schutz gegen Halluzinationen (z. B. Zitatpflicht mit Seitenzahl und Erlaubnis für „nicht gefunden“)',
        'Berücksichtigung der menschlichen Endkontrolle für kritische Klauseln',
      ],
      sampleSolution:
        'Pilot-Konzept „Angebotsprüfung Einkauf“:\n1. Tokens & Kosten: Angebote werden vorab per Stichwort- und Abschnittsfilter auf Preis-, Index- und Laufzeitkapitel reduziert (~1.500 statt 40.000 Tokens pro Angebot).\n2. Kontextfenster sauber halten: Keine unnötigen E-Mail-Signaturen oder Standard-AGB-Anhänge mitgeben, damit wichtige Ausnahmeklauseln nicht untergehen.\n3. Temperatur auf 0,1 setzen: Maximale Konsistenz bei der Klassifikation von Risiko-Klauseln.\n4. Halluzinationsschutz: Pflicht zur wörtlichen Textstelle plus Seitenzahl; ist keine Preisklausel enthalten, muss das System ausdrücklich „Keine Preisanpassungsklausel im geprüften Abschnitt gefunden“ ausgeben. Jede markierte Klausel wird im Einkauf kurz gegen das Originalzitat gegengeprüft.',
      evaluationKeywords: ['token', 'kontext', 'temperatur', '0,1', '0.1', 'zitat', 'quelle', 'halluzination', 'abschnitt'],
    },
  },
  {
    id: 'B3',
    tier: 0,
    tierLabel: 'Tier 0 · Grundlagen ohne Vorwissen',
    title: 'Daten, JSON („digitaler Steckbrief“) & APIs für Nicht-Entwickler',
    shortTitle: 'JSON & APIs',
    subtitle: 'Wie unordentliche Texte in saubere Datenpakete verwandelt werden und über Schnittstellen sicher in Zielsysteme fließen.',
    durationMinutes: 18,
    prerequisites: ['B1'],
    layout: { x: 520, y: 165 },
    labId: 'email-json',
    labTitle: 'Mini-Lab: E-Mail → Digitaler Steckbrief (JSON) Mapper',
    plainExplanation: [
      'Ein Mensch versteht eine E-Mail wie „Hallo, die Muster GmbH braucht dringend bis Freitag 15 Lizenzen — bitte Rechnung an Einkauf!“ sofort. Ein ERP- oder Ticket-System kann damit aber nichts anfangen, solange die Infos nicht in beschrifteten Feldern stehen.',
      'Genau dafür nutzt die Softwarewelt JSON: Stell dir JSON einfach als einen digitalen Steckbrief vor. Jede Information bekommt ein klares Etikett (Schlüssel) und einen eindeutigen Inhalt (Wert), zum Beispiel `"kunde": "Muster GmbH"` oder `"anzahl": 15`.',
      'Eine API (Programmierschnittstelle) ist der standardisierte Bestellschalter zwischen zwei Systemen. Sobald das Sprachmodell über sogenannte Structured Outputs (technisch erzwungene Schema-Vorgaben statt bloßer Bitte im Text) einen garantiert gültigen digitalen Steckbrief erzeugt hat, kann die API ihn fehlertolerant im CRM, Jira oder ERP abliefern.',
    ],
    analogy: {
      title: 'Steckbrief am Bestellschalter',
      description:
        'JSON ist das sauber ausgefüllte Bestellformular mit Kästchen („Name“, „Menge“, „Dringlichkeit“). Die API ist die Durchreiche zur Küche, die nur komplett ausgefüllte Zettel annimmt und sofort eine Bestellnummer zurückgibt.',
    },
    keyTerms: ['json', 'api', 'io-kontrakt', 'structured-outputs'],
    framework: {
      title: 'Vom Freitext zur System-Aktion in 3 Schritten',
      summary: 'Warum strukturierte Daten der eigentliche Schlüssel für messbare Automatisierung sind.',
      pillars: [
        {
          title: '1. Unstrukturiert rein, strukturiert raus',
          description: 'Das LLM produziert keinen langen Roman, sondern füllt ein festes JSON-Gerüst mit vereinbarten Feldnamen.',
          pmTakeaway: 'Als PM immer fragen: „Welche genauen Felder braucht das Zielsystem am Ende?“',
        },
        {
          title: '2. Typen & Pflichtfelder absichern',
          description: 'Datum bleibt ISO-Datum (`2026-12-18`), Betrag bleibt Zahl, Kategorie kommt nur aus einer festen Liste (`Reklamation | Angebot | Frage`).',
          pmTakeaway: 'Freitext-Kategorien verunreinigen jedes Reporting.',
        },
        {
          title: '3. API-Trennung statt direktem Datenbank-Durchgriff',
          description: 'Die KI greift nie direkt auf Tabellen zu, sondern ruft definierte API-Endpunkte auf — mit Validierung und Protokollierung.',
          pmTakeaway: 'APIs erzwingen Rechteprüfung und machen Änderungen nachvollziehbar.',
        },
      ],
    },
    workedExample: {
      title: 'Support-Postfach automatisiert ins Ticket-System übergeben',
      context: 'Kunden schreiben formlos an support@firma.de; bisher tippt der Innendienst 40 Minuten täglich ab.',
      steps: [
        {
          stepNumber: 1,
          title: 'Felder mit dem Fachbereich definieren',
          detail: 'Team einigt sich auf 5 Pflichtfelder: `firma`, `kategorie`, `prioritaet`, `zusammenfassung`, `vertragsnummer`.',
        },
        {
          stepNumber: 2,
          title: 'KI füllt den digitalen Steckbrief',
          detail: 'Aus der E-Mail entsteht valides JSON; fehlt die Vertragsnummer, trägt die KI sauber `null` ein statt zu raten.',
          artifact: '{ "firma": "Nordwind AG", "kategorie": "Störung", "prioritaet": "hoch", "vertragsnummer": null }',
        },
        {
          stepNumber: 3,
          title: 'Schema-Check prüft Vollständigkeit',
          detail: 'Klassischer Code validiert vor dem Versand, ob `kategorie` zu den erlaubten Werten gehört.',
        },
        {
          stepNumber: 4,
          title: 'API legt Ticket an',
          detail: 'Ein `POST /api/tickets`-Aufruf übermittelt das JSON ans Ticket-System und gibt Ticket-ID `#T-9042` zurück.',
        },
      ],
    },
    praxisScenario: {
      title: 'IT lehnt „Chat-Bot mit ERP-Zugriff“ ab',
      situation:
        'Ein Fachbereich möchte, dass ein LLM „einfach Bestellungen direkt in SAP ändert“. Die IT blockiert sofort wegen Sicherheitsbedenken.',
      challenge:
        'Direkte Schreibzugriffe ohne Struktur und API-Vertrag wären tatsächlich gefährlich.',
      solution:
        'Gemeinsam definiert man einen kleinen JSON-Steckbrief (Bestellnummer, gewünschte Mengenänderung, Begründung) und nutzt eine bestehende SAP-API mit Freigabe-Status „Entwurf zur Prüfung“.',
    },
    antiPatterns: [
      {
        title: 'Fließtext als Schnittstelle',
        symptom: 'Das LLM antwortet in Prosa („Der Kunde möchte vermutlich 15 Lizenzen...“) und ein anderes Programm soll das per Textsuche irgendwie auslesen.',
        fix: 'Immer von Beginn an auf ein klares JSON-Schema bestehen.',
      },
      {
        title: 'Fehlende Werte durch „k. A.“-Texte mischen',
        symptom: 'Mal steht im Datumsfeld `"unbekannt"`, mal `"nächste Woche"`, mal `"-"`, sodass die API abstürzt.',
        fix: 'Einheitliches `null` für fehlende Werte plus definiertes Datumsformat vereinbaren.',
      },
    ],
    drills: [
      {
        id: 'B3-D1',
        question: 'Welchen entscheidenden Vorteil bietet JSON („digitaler Steckbrief“) gegenüber einer frei formulierten KI-Antwort?',
        options: [
          {
            id: 'a',
            label: 'Die KI kann dadurch schöner und kreativer schreiben.',
            rationale: 'Nein — JSON zielt nicht auf Stil, sondern auf eindeutige Struktur.',
          },
          {
            id: 'b',
            label: 'Nachgelagerte Software und APIs können jedes Feld eindeutig auslesen, prüfen und ohne manuelles Abtippen weiterverarbeiten.',
            rationale: 'Genau richtig! JSON schlägt die Brücke zwischen menschlicher Sprache und verlässlichen Unternehmenssystemen.',
          },
          {
            id: 'c',
            label: 'JSON macht API-Zugriffsrechte überflüssig.',
            rationale: 'Falsch. Berechtigungen und Authentifizierung bleiben auf API-Ebene zwingend erforderlich.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'JSON macht Sprach-Outputs maschinenlesbar und automatisierbar.',
      },
      {
        id: 'B3-D2',
        question: 'In einer Kunden-E-Mail fehlt das gewünschte Lieferdatum. Was sollte die KI im JSON-Steckbrief eintragen?',
        options: [
          {
            id: 'a',
            label: 'Den Wert `null` (oder ein explizites Flag `datum_fehlt: true`), damit das Folgesystem sauber nachfragen kann.',
            rationale: 'Richtig! Ein ehrliches `null` lässt sich eindeutig per Code abfangen — ganz ohne geratene Daten.',
          },
          {
            id: 'b',
            label: 'Einfach das morgige Datum, damit kein Pflichtfeld leer bleibt.',
            rationale: 'Gefährliche Halluzination: Ein geratenes Datum führt zu falschen Lieferversprechen.',
          },
          {
            id: 'c',
            label: 'Den gesamten Satz „Kunde hat kein Datum genannt“ ins Datumsfeld schreiben.',
            rationale: 'Führt zu Typfehlern an der API, wenn ein Kalenderdatum erwartet wird.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Fehlende Informationen sauber als `null` kennzeichnen — niemals erfinden.',
      },
    ],
    practiceTask: {
      title: 'Digitalen Steckbrief für Reklamationen entwerfen',
      scenario: 'Im Kundenservice gehen täglich 120 Reklamationen per E-Mail ein. Bisher tippen Mitarbeitende Kundenname, Rechnungsnummer, Schadensart, Warenwert und Dringlichkeit manuell ins CRM.',
      prompt:
        'Entwirf für das Entwicklerteam eine kurze Spezifikation: Welche 5–6 JSON-Felder soll der digitale Steckbrief enthalten, welche Wertebereiche/Typen gelten und wie reagiert die API bei fehlenden Angaben?',
      placeholder:
        'Felder des JSON-Steckbriefs:\n- kunde (Text, Pflicht)\n- ...\nUmgang mit fehlenden Feldern:\n- ...\nAPI-Ablauf:\n- ...',
      successCriteria: [
        '5–6 sinnvolle Schlüsselnamen (Felder) für Reklamationen definiert',
        'Klare Datentypen oder feste Auswahlwerte (z. B. Zahl für Warenwert, feste Liste für Dringlichkeit/Schadensart)',
        'Regel für fehlende Informationen (null statt Raten + Rückfrage/Markierung)',
        'Kurze Beschreibung der API-Übergabe ans CRM (z. B. Entwurf oder Ticket-Erstellung)',
      ],
      sampleSolution:
        'Spezifikation „Digitaler Steckbrief Reklamation“:\n- `kunde`: Text (Pflicht, `null` falls unbekannt)\n- `rechnungsnummer`: Text im Format RE-XXXX (oder `null`, falls nicht genannt)\n- `schadensart`: Feste Liste (`Transportschaden | Falschlieferung | Defekt | Sonstiges`)\n- `warenwert_eur`: Dezimalzahl (ohne Währungszeichen, `null` falls unklar)\n- `dringlichkeit`: Feste Liste (`niedrig | mittel | hoch`)\n- `kurzbeschreibung`: Max. 200 Zeichen Zusammenfassung\n\nFehler- und Lückenregel: Fehlen Rechnungsnummer oder Warenwert, setzt die KI `null` und ergänzt `klaerungsbedarf: true`. Die CRM-API legt trotzdem einen Ticket-Entwurf an und routet ihn zur kurzen Vervollständigung an den Innendienst statt abzubrechen.',
      evaluationKeywords: ['json', 'feld', 'typ', 'liste', 'null', 'api', 'crm', 'pflicht', 'rechnungsnummer'],
    },
  },
  {
    id: 'B4',
    tier: 0,
    tierLabel: 'Tier 0 · Grundlagen ohne Vorwissen',
    title: 'Wie KI auf Firmenwissen zugreift — System-Prompt vs. RAG vs. Fine-Tuning',
    shortTitle: 'Prompt vs. RAG vs. Fine-Tuning',
    subtitle: 'Warum „Modell nachtrainieren“ fast immer der falsche Start ist — und wann Spickzettel, Open-Book oder Studium passt.',
    durationMinutes: 22,
    prerequisites: ['B2', 'B3'],
    layout: { x: 340, y: 330 },
    labId: 'knowledge-compass',
    labTitle: 'Mini-Lab: Prüfungs-Kompass (Prompt vs. RAG vs. Fine-Tuning)',
    plainExplanation: [
      'Ein öffentliches Sprachmodell weiß viel über die allgemeine Welt, kennt aber weder eure aktuellen Preislisten noch eure Betriebsvereinbarung oder Produkt-Updates von gestern. Für den Zugriff auf internes Firmenwissen gibt es genau drei Wege.',
      'Erstens der System-Prompt („Spickzettel“): Kurze, stabile Regeln wie Tonalität, Output-Format und wenige gute Beispiele (Few-Shot statt nur Zero-Shot-Anweisung) werden bei jeder Anfrage mitgeschickt. Zweitens RAG — Retrieval-Augmented Generation („Open-Book-Prüfung“): Dokumente werden vorab als Bedeutungs-Koordinaten (Embeddings) in einer Vektorsuche abgelegt, sodass die Suche auch bei Synonymen genau die passenden Textabschnitte findet und aktuell auf den Tisch legt.',
      'Drittens Fine-Tuning („Fachstudium“): Man trainiert das Modell auf tausenden Beispielen nach, damit es einen speziellen Tonfall, eine Branchen-Klassifikation oder ein knappes Format verinnerlicht. Für sich ändernde Fakten ist Fine-Tuning allerdings teuer und träge.',
    ],
    analogy: {
      title: 'Spickzettel vs. Open-Book-Prüfung vs. Fachstudium',
      description:
        'System-Prompt ist ein einseitiger Spickzettel. RAG ist die Open-Book-Prüfung, bei der du im aktuellen Ordner nachschlägst und mit Seitenzahl zitierst. Fine-Tuning ist ein mehrmonatiges Studium: Es prägt Stil und Denkmuster, ersetzt aber keine aktuelle Akte.',
    },
    keyTerms: ['system-prompt', 'rag', 'embeddings-hybrid-search', 'few-shot', 'fine-tuning', 'context-window', 'halluzination', 'llm'],
    framework: {
      title: 'Entscheidungskompass für Firmenwissen',
      summary: 'Immer in der einfachsten Stufe starten, bevor man Infrastruktur oder Trainingskosten aufbaut.',
      pillars: [
        {
          title: 'Stufe 1: System-Prompt (klein & stabil)',
          description: 'Bis ca. 5–10 Seiten stabile Regeln, Rollenbild, Output-Format und wenige Kernfakten. Sofort änderbar ohne Zusatzdatenbank.',
          pmTakeaway: '80 % aller Prototypen beginnen genau hier.',
        },
        {
          title: 'Stufe 2: RAG (dynamische & große Wissensbasis)',
          description: 'Hunderte bis Millionen Dokumente, tägliche Updates, Pflicht zu Quellenangaben und Zugriffsrechten.',
          pmTakeaway: 'Standard für Wissensassistenten, Support, HR, Recht und Produktdoku.',
        },
        {
          title: 'Stufe 3: Fine-Tuning (Stil, Spezialmuster, Kosten)',
          description: 'Erst sinnvoll bei tausenden geprüften Beispielen für konsistente Tonalität, Klassifikation oder ein kleines schnelles Spezialmodell.',
          pmTakeaway: 'Niemals als Wissensdatenbank für Fakten einsetzen.',
        },
      ],
    },
    workedExample: {
      title: 'Fehlentscheidung im Kundenservice korrigieren',
      context: 'Ein Beratungshaus bietet an, für 85.000 € ein LLM auf allen 4.000 Produkt-PDFs per Fine-Tuning zu trainieren.',
      steps: [
        {
          stepNumber: 1,
          title: 'Kritische Frage nach Änderungsrate',
          detail: 'Die Produktabteilung aktualisiert Preise und technische Datenblätter jede Woche.',
        },
        {
          stepNumber: 2,
          title: 'Fine-Tuning-Risiko aufdecken',
          detail: 'Nach zwei Wochen wären die eintrainierten Preise veraltet — und das Modell kann beim Nachtrainieren weder Quellen verlinken noch Rechte je Kundengruppe trennen.',
        },
        {
          stepNumber: 3,
          title: 'Architektur auf RAG + System-Prompt umstellen',
          detail: 'System-Prompt regelt Ansprache und Struktur; RAG indiziert alle Datenblätter mit Versionsdatum und Quelle.',
        },
        {
          stepNumber: 4,
          title: 'Einsparung & Qualitätsgewinn',
          detail: 'Startkosten sinken um über 70 %, neue PDFs sind binnen 5 Minuten live und jede Antwort verweist auf das exakte Datenblatt.',
        },
      ],
    },
    praxisScenario: {
      title: 'Marketing will „echte Markenstimme“ plus aktuelle Kampagnen',
      situation:
        'Das Brand-Team möchte Entwürfe im unverwechselbaren Konzernstil, die aber stets aktuelle Produktpreise und laufende Aktionen nennen.',
      challenge:
        'Nur RAG liefert manchmal trockene Tonalität; nur Fine-Tuning erfindet veraltete Aktionspreise.',
      solution:
        'Kombination aus System-Prompt mit 5 konkreten Stil-Beispielen (Few-Shot) + RAG-Abruf der tagesaktuellen Kampagnen- und Preisliste. Fine-Tuning wird erst nach 6 Monaten evaluiert, falls überhaupt nötig.',
    },
    antiPatterns: [
      {
        title: 'Fine-Tuning als Wissensspeicher missbrauchen',
        symptom: 'Jedes Quartal soll teuer nachtrainiert werden, um neue Handbücher abzubilden.',
        fix: 'Fakten konsequent in RAG auslagern.',
      },
      {
        title: 'Sofort eine komplexe RAG-Plattform für 3 Seiten Text bauen',
        symptom: 'Monatelanger Aufbau einer Vektor-Datenbank für 15 FAQ-Einträge.',
        fix: 'Solange alles sauber und günstig in den System-Prompt passt, dort bleiben.',
      },
    ],
    drills: [
      {
        id: 'B4-D1',
        question: 'Ein Unternehmen hat 12.000 wöchentlich aktualisierte Montageanleitungen und benötigt Antworten mit genauer Dokumentangabe. Welcher Ansatz ist richtig?',
        options: [
          {
            id: 'a',
            label: 'Wöchentliches Fine-Tuning des Modells auf allen 12.000 PDFs.',
            rationale: 'Unwirtschaftlich und unsicher: Fine-Tuning liefert keine garantierten Quellennachweise und veraltet ständig.',
          },
          {
            id: 'b',
            label: 'RAG (Retrieval-Augmented Generation) kombiniert mit einem klaren System-Prompt.',
            rationale: 'Richtig! RAG lädt nur die passenden aktuellen Anleitungen und ermöglicht präzise Quellenangaben.',
          },
          {
            id: 'c',
            label: 'Alle 12.000 Anleitungen fest in den System-Prompt kopieren.',
            rationale: 'Technisch unmöglich bzw. extrem teuer — das sprengt Kontextfenster und Budgets sofort.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Veränderliche, große Wissensmengen mit Quellenpflicht gehören immer in RAG.',
      },
      {
        id: 'B4-D2',
        question: 'Wann ist ein reiner System-Prompt (ohne RAG-Infrastruktur) die beste Wahl?',
        options: [
          {
            id: 'a',
            label: 'Wenn nur 4 Seiten stabile Stil- und Klassifikationsregeln nötig sind, die sich selten ändern.',
            rationale: 'Genau richtig! Einfach, schnell, kostengünstig und in Minuten anpassbar.',
          },
          {
            id: 'b',
            label: 'Wenn Mitarbeitende je nach Abteilung unterschiedliche vertrauliche Dokumente suchen sollen.',
            rationale: 'Hier braucht es RAG mit Zugriffsrechten (ACL/RBAC), keinen statischen System-Prompt.',
          },
          {
            id: 'c',
            label: 'Wenn das Modell eine völlig neue medizinische Fachsprache über 50.000 Diagnosen lernen soll.',
            rationale: 'Für tiefgreifende Spezialmuster in großem Umfang wäre eher Fine-Tuning (ergänzt durch RAG) relevant.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Starte so einfach wie möglich: System-Prompt vor RAG, RAG vor Fine-Tuning.',
      },
    ],
    practiceTask: {
      title: 'Architektur-Empfehlung für den Lenkungsausschuss',
      scenario: 'Ein Vorstand fragt dich nach drei geplanten KI-Vorhaben: (1) Tonalitäts-Assistent mit 3 Seiten Markenleitfaden, (2) IT-Service-Bot auf 2.500 sich täglich ändernden Wiki-Artikeln, (3) Hochvolumiger Klassifikator für 500.000 kurze Support-Tags im Monat auf Basis von 20.000 geprüften historischen Beispielen.',
      prompt:
        'Ordne jedem der drei Vorhaben die passende Methode (System-Prompt, RAG oder Fine-Tuning) zu und begründe kurz jeweils Nutzen, Risiko und Kostenhebel für Nicht-Techniker.',
      placeholder:
        'Vorhaben 1 (Markenleitfaden): ...\nVorhaben 2 (IT-Service-Bot): ...\nVorhaben 3 (500k Support-Tags): ...',
      successCriteria: [
        'Vorhaben 1 eindeutig System-Prompt (inkl. Few-Shot-Beispielen) zugeordnet und begründet',
        'Vorhaben 2 eindeutig RAG zugeordnet (wegen Aktualität, Umfang und Quellenangabe)',
        'Vorhaben 3 sinnvoll mit Fine-Tuning (und kleinem Spezialmodell/Kostenhebel) verknüpft',
        'Klare, managementtaugliche Alltagsbegründung statt reiner Schlagworte',
      ],
      sampleSolution:
        '1. Markenleitfaden (3 Seiten): System-Prompt. Der Umfang ist klein und stabil; wir legen ihn als „Spickzettel“ mit 3 Beispieltexten in jede Anfrage. Keine Vektor-Datenbank nötig, Änderungszeit unter 5 Minuten.\n2. IT-Service-Bot (2.500 dynamische Wiki-Artikel): RAG („Open-Book“). Artikel ändern sich täglich und erfordern Quelllinks. RAG ruft nur aktuelle, freigegebene Artikel ab und vermeidet teures Nachtrainieren.\n3. Hochvolumiger Tag-Klassifikator (500.000 Fälle/Monat): Fine-Tuning eines kleinen, schnellen Modells auf den 20.000 geprüften historischen Beispielen. Dadurch sparen wir lange Beispiel-Prompts pro Anfrage, senken die laufenden Token-Kosten massiv und erreichen stabile Kategorie-Treue.',
      evaluationKeywords: ['system-prompt', 'rag', 'fine-tuning', 'aktuell', 'quelle', 'kosten', 'volumen', 'beispiel'],
    },
  },
];
