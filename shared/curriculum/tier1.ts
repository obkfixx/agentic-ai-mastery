import type { CurriculumModule } from '../types.js';

export const TIER_1_MODULES: CurriculumModule[] = [
  {
    id: 'F1',
    tier: 1,
    tierLabel: 'Tier 1 · Fundamente im Projekt',
    title: 'Fehlerketten (pⁿ) & LLM-Grenzen in echten Projekten meistern',
    shortTitle: 'Fehlerketten (pⁿ)',
    subtitle: 'Warum zehn „95-%-Schritte“ in Folge plötzlich auf 60 % abstürzen — und wie du Architekturen resilient baust.',
    durationMinutes: 22,
    prerequisites: ['B4'],
    layout: { x: 170, y: 500 },
    labId: 'error-chain',
    labTitle: 'Mini-Lab: Fehlerketten-Simulator (pⁿ)',
    plainExplanation: [
      'In Demos beeindruckt ein einzelner KI-Schritt fast immer: „95 % Genauigkeit!“ klingt reif für den Live-Betrieb. Doch reale Geschäftsprozesse bestehen fast nie aus einem Schritt, sondern aus einer Kette vieler Teilschritte hintereinander.',
      'Mathematisch multiplizieren sich unabhängige Erfolgswahrscheinlichkeiten: Bei Zuverlässigkeit p pro Schritt und n unkontrollierten KI-Schritten liegt die Gesamtzuverlässigkeit der Kette nur noch bei p hoch n. Aus 0,95 pro Schritt werden nach 10 Schritten nur noch 0,95¹⁰ = 59,9 % — vier von zehn Fällen scheitern oder laufen unbemerkt schief.',
      'Die Lösung heißt nicht „auf ein noch schlaueres Modell warten“, sondern Fehlerketten aktiv verkürzen: möglichst viele Schritte in deterministischen Code verlagern, Zwischenergebnisse sofort per Schema prüfen und bei Unsicherheit gezielt abfangen.',
    ],
    analogy: {
      title: 'Stille Post im Großraumbüro',
      description:
        'Selbst wenn zehn Kolleginnen nacheinander eine Nachricht jeweils zu 95 % korrekt weitergeben, kommt am zehnten Schreibtisch in rund 40 % der Fälle eine verfälschte Botschaft an. Nur ein kurzer Rückcheck nach jedem zweiten Tisch rettet das Ergebnis.',
    },
    keyTerms: ['fehlerkette', 'deterministisch', 'golden-dataset', 'pass-at-k-vs-pass-pow-k'],
    framework: {
      title: 'Die 4 Hebel gegen Fehlerketten',
      summary: 'Wie Projektmanager aus einer wackeligen 60-%-Kette einen stabilen 98-%-Produktionsprozess machen.',
      pillars: [
        {
          title: '1. Kette verkürzen (n senken)',
          description: 'Jeden Schritt entfernen, der genauso gut in einem klassischen API-Aufruf oder einer Datenbankabfrage erledigt wird.',
          pmTakeaway: 'Weniger KI-Übergaben = exponentiell weniger Fehler.',
        },
        {
          title: '2. Code-Prüfpunkte zwischen den Schritten',
          description: 'Nach jedem KI-Schritt prüft Code Format, Pflichtfelder, Summen und Plausibilität, bevor der nächste Schritt startet.',
          pmTakeaway: 'Frühe Fehler nicht bis ins Zielsystem durchreichen.',
        },
        {
          title: '3. Einzel-Genauigkeit p durch Evals erhöhen',
          description: 'Besseres Context Engineering, Few-Shot-Beispiele und engere Aufgaben erhöhen p von 92 % auf 98,5 %.',
          pmTakeaway: 'Kleine Verbesserungen pro Schritt wirken hoch n enorm.',
        },
        {
          title: '4. Gezieltes Eskalationsnetz',
          description: 'Fälle mit geringer Konfidenz oder fehlenden Feldern gehen automatisch an einen Menschen statt blind weiterzulaufen.',
          pmTakeaway: 'Kontrollierte Ausnahmen sind billiger als Folgeschäden.',
        },
      ],
    },
    workedExample: {
      title: 'Aus 8-stufigem Agenten wird stabiler 2-Schritt-Hybrid',
      context: 'Ein geplanter Vertrags-Workflow sollte 8 LLMs hintereinander schalten (Einlesen -> Trennen -> Klauseln -> Risiko -> Preis -> Vergleich -> E-Mail -> ERP).',
      steps: [
        {
          stepNumber: 1,
          title: 'Ausgangsrechnung zeigt Risiko',
          detail: 'Bei p = 94 % je Schritt ergibt 0,94⁸ = 61,0 % End-to-End-Erfolg. In fast 4 von 10 Verträgen stimmt mindestens ein Teilergebnis nicht.',
        },
        {
          stepNumber: 2,
          title: 'Deterministische Schritte auslagern',
          detail: 'Dokument-Splitting, Preisabgleich gegen die Tabelle und ERP-Buchung übernimmt klassischer Code; zwei redundante LLM-Schritte werden zusammengefasst.',
        },
        {
          stepNumber: 3,
          title: 'Validierungs-Gate einziehen',
          detail: 'Es bleiben nur noch 2 fokussierte KI-Schritte (Klausel-Extraktion & Entwurf) mit strengem Schema-Check dazwischen.',
        },
        {
          stepNumber: 4,
          title: 'Neuer Zuverlässigkeitswert',
          detail: 'Mit optimiertem Kontext steigt p auf 98 % und n sinkt auf 2: 0,98² = 96,0 % — der Rest läuft sauber in die Ausnahme-Prüfung.',
        },
      ],
    },
    praxisScenario: {
      title: 'Automatisierungs-Agentur verspricht „99 % End-to-End“ bei 12 Schritten',
      situation:
        'Ein externer Dienstleister präsentiert beeindruckende Demo-Slides mit einer 12-teiligen Agenten-Kette und behauptet 99 % Gesamtqualität.',
      challenge:
        'Selbst bei extrem hohen 98 % pro Einzelschritt läge die reale Gesamtkette ohne Code-Prüfpunkte nur bei 0,98¹² = 78,5 %.',
      solution:
        'Du forderst eine Schritt-für-Schritt-Evaluation pro Teilstufe, streichst 7 unnötige LLM-Handoffs zugunsten klassischer Logik und definierst Zwischen-Validierungen.',
    },
    antiPatterns: [
      {
        title: 'Demo-Erfolg mit Produktions-Mathematik verwechseln',
        symptom: 'Ein Showcase klappt an 3 Beispielen — niemand misst die Multiplikation über 100 reale Fälle.',
        fix: 'Vor dem Go-Live Gesamt-Fehlerrate über den gesamten Pfad an realen Fällen messen.',
      },
      {
        title: 'Fehler durch „noch einen Prüf-Agenten“ kaschieren',
        symptom: 'Statt die Kette zu vereinfachen, hängt man weitere KI-Schritte hinten dran — das steigert Latenz und Kosten weiter.',
        fix: 'Zuerst vereinfachen und deterministisch validieren; Prüf-KI nur gezielt bei hoher Fehlerwirkung einsetzen.',
      },
    ],
    drills: [
      {
        id: 'F1-D1',
        question: 'Ein Workflow besteht aus 6 unkontrollierten KI-Schritten hintereinander. Jeder Einzelschritt hat p = 92 % Genauigkeit. Wo liegt die ungefähre Gesamtzuverlässigkeit?',
        options: [
          {
            id: 'a',
            label: 'Weiterhin bei ca. 92 %, weil die Schritte ja gleich gut sind.',
            rationale: 'Häufiger Denkfehler! Unabhängige Fehler addieren bzw. multiplizieren sich über die Kette.',
          },
          {
            id: 'b',
            label: 'Bei rund 60,6 % (0,92⁶) — fast 4 von 10 Durchläufen enthalten mindestens einen Fehler.',
            rationale: 'Exakt berechnet! Genau deshalb sind lange, ungesicherte KI-Ketten im Enterprise-Betrieb so riskant.',
          },
          {
            id: 'c',
            label: 'Bei ca. 85 %, weil sich Fehler teilweise ausgleichen.',
            rationale: 'In Prozessketten gleichen sich Struktur- oder Faktenfehler nicht gegenseitig aus, sondern verstärken Folgefehler.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Immer pⁿ überschlagen, bevor man mehrstufige Agentenketten freigibt.',
      },
      {
        id: 'F1-D2',
        question: 'Was ist der wirksamste erste Schritt, wenn eine 7-teilige KI-Kette zu viele Fehler produziert?',
        options: [
          {
            id: 'a',
            label: 'Einen achten LLM-Agenten vorschalten, der den Prozess motiviert.',
            rationale: 'Vergrößert n weiter und verschlechtert Tendenz und Kosten.',
          },
          {
            id: 'b',
            label: 'Die Kette verkürzen, feste Prüfungen in klassischen Code verlagern und nach jedem KI-Schritt hart gegen ein Schema validieren.',
            rationale: 'Richtig! Weniger KI-Schritte (kleineres n) plus harte Code-Gates bremsen die Fehlerfortpflanzung sofort.',
          },
          {
            id: 'c',
            label: 'Temperatur auf 1,0 erhöhen, damit die KI kreativer korrigiert.',
            rationale: 'Kontraproduktiv: Höhere Temperatur verringert Konsistenz und verschärft Abweichungen.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Resilienz entsteht durch Kürzen der Kette und deterministische Zwischenprüfungen.',
      },
    ],
    practiceTask: {
      title: 'Fehlerketten-Review eines geplanten Use Cases',
      scenario: 'Dein Team plant einen 6-stufigen KI-Rechnungsworkflow (OCR -> KI-Kategorisierung -> KI-Kontierung -> KI-Plausibilitätsprüfung -> KI-Kostenstellen-Zuordnung -> KI-Freigabemail), jeder Einzelschritt mit ca. 93 % Güte.',
      prompt:
        'Berechne grob die erwartbare Gesamtzuverlässigkeit (0,93⁶), erkläre dem Fachbereich das Risiko und schlage konkret vor, wie du die Kette auf maximal 2–3 sichere KI-Schritte umbaust.',
      placeholder:
        'Rechnung & Risiko:\n...\nUmbau-Vorschlag (Code vs. KI + Checkpoints):\n...',
      successCriteria: [
        'Korrekte Einordnung der Gesamtwahrscheinlichkeit (ca. 64–65 % bzw. ~35 % Fehlerquote)',
        'Konkreter Vorschlag zur Verkürzung der KI-Kette (mindestens 2–3 Schritte durch Code/Regeln ersetzen)',
        'Einbau mindestens eines harten Validierungs-Gates (z. B. Summen-/Stammdatenprüfung)',
        'Klarer Eskalationspfad für unsichere Fälle statt blindem Durchlaufen',
      ],
      sampleSolution:
        'Mathematische Einordnung: Bei 6 ungesicherten KI-Schritten mit je 93 % Einzelgenauigkeit liegt die End-to-End-Zuverlässigkeit bei 0,93⁶ ≈ 64,8 %. Mehr als jede dritte Rechnung würde mindestens einen Fehler enthalten.\n\nUmbau auf ein resilientes Hybrid-Design:\n- Schritt 1 (KI, n=1): Strukturierte Extraktion der Rechnungsdaten ins JSON-Format.\n- Code-Gate: Harte Rechenprüfung (Netto + Steuer = Brutto), Dublettencheck und Lieferantenabgleich gegen die Stammdaten-API.\n- Kontierung & Kostenstelle: Deterministische Regelmatrix anhand Lieferant + Warengruppe; die KI schlägt nur dort eine Kontierung vor, wo eine neue, unbekannte Position auftaucht (n=2).\n- Freigabe-Mail: Klassisches Template mit festen Platzhaltern statt LLM.\n\nErgebnis: Statt 6 LLM-Sprüngen laufen maximal 1–2 gezielte KI-Schritte mit 96–98 % Sicherheit und klaren Ausnahmepfaden.',
      evaluationKeywords: ['64', '65', '0,93', 'verkürz', 'code', 'stammdaten', 'validier', 'eskalation', 'template'],
    },
  },
  {
    id: 'F3',
    tier: 1,
    tierLabel: 'Tier 1 · Fundamente im Projekt',
    title: 'Kontext-Engineering, Daten-Readiness & Enterprise-RAG inkl. RBAC/ACLs',
    shortTitle: 'Context & Enterprise-RAG',
    subtitle: 'Warum „Müll rein, Müll raus“ bei KI doppelt gilt — und wie Zugriffsrechte und frische Daten über Erfolg entscheiden.',
    durationMinutes: 25,
    prerequisites: ['B4'],
    layout: { x: 510, y: 500 },
    labId: 'rag-acl-guard',
    labTitle: 'Interaktives Spiel: RAG-Pförtner & Hybrid-Search-Simulator',
    plainExplanation: [
      'Viele RAG-Piloten scheitern nicht am Sprachmodell, sondern an chaotischen Quell-Dokumenten: Fünf Versionen derselben Richtlinie auf SharePoint, eingescannte PDFs ohne echten Text oder Tabellen, die beim Zerschneiden auseinandergerissen werden.',
      'Context Engineering sorgt dafür, dass das Sprachmodell genau die sauber aufbereiteten, aktuellen und klar abgegrenzten Textbausteine bekommt, die zur Frage gehören — samt Metadaten wie Abteilung, Gültigkeitsdatum und Dokumenttitel. Für hohe Treffsicherheit kombiniert man semantische Embeddings (Vektorsuche für Bedeutung & Synonyme) mit klassischer Stichwortsuche (Hybrid Search) plus Reranking — denn reine Vektorsuche übersieht oft exakte Vertrags-, Fehler- oder Artikelnummern.',
      'Im Unternehmen kommt eine Pflichtschicht hinzu: RBAC und ACLs (Rollen- und Dokument-Zugriffsrechte). Ein Assistent darf einer Praktikantin im Vertrieb niemals Auszüge aus einer vertraulichen Restrukturierungs-Präsentation zitieren, nur weil beide im selben Suchindex liegen.',
    ],
    analogy: {
      title: 'Sortiertes Archiv mit Pförtner',
      description:
        'Enterprise-RAG ist keine offene Wühlkiste, sondern ein gut sortiertes Firmenarchiv: Jede Akte hat einen Stempel mit Datum und Zuständigkeit — und der Pförtner gibt dem Assistenten nur Akten heraus, für die der anfragende Mitarbeitende eine Freigabe besitzt.',
    },
    keyTerms: ['context-engineering', 'rag', 'embeddings-hybrid-search', 'acl-rbac', 'context-window', 'context-rot', 'agent-memory', 'system-prompt'],
    framework: {
      title: 'Die 4 Säulen von Enterprise Data Readiness',
      summary: 'Ohne diese vier Grundlagen wird aus einem glänzenden RAG-Prototyp ein Sicherheits- oder Qualitätsproblem.',
      pillars: [
        {
          title: '1. Quellen-Hygiene & Ownership',
          description: 'Veraltete Entwürfe ausschließen, eine eindeutige „Single Source of Truth“ definieren und fachliche Eigentümer benennen.',
          pmTakeaway: 'Vor Projektstart 20 % Zeit für Dokumenten-Bereinigung einplanen.',
        },
        {
          title: '2. Sinnvolles Chunking, Hybrid Search & Reranking',
          description: 'Dokumente an Überschriften und Tabellen sauber trennen, Metadaten anfügen und Vektor-Embeddings mit Keyword-Suche (Hybrid Search + Reranking) kombinieren.',
          pmTakeaway: 'Reine Vektorsuche scheitert bei Teilenummern — Hybrid Search gehört in jeden Enterprise-Standard.',
        },
        {
          title: '3. Durchgängige Rechteprüfung (ACL/RBAC)',
          description: 'Die Suchabfrage filtert bereits vor der Übergabe ans LLM anhand der Nutzeridentität (z. B. Entra ID / AD-Gruppen).',
          pmTakeaway: 'Rechte niemals „per System-Prompt verbieten“ — immer technisch im Retrieval filtern.',
        },
        {
          title: '4. Aktualisierungs-Pipeline (Freshness)',
          description: 'Ändert oder löscht jemand ein Dokument im Quellsystem, aktualisiert bzw. entfernt die Pipeline den Index automatisch.',
          pmTakeaway: 'Gelöschte Dokumente dürfen nicht als „Geister-Treffer“ im Bot weiterleben.',
        },
      ],
    },
    workedExample: {
      title: 'Wissensassistent für 1.200 Beratende sicher live bringen',
      context: 'Confluence, SharePoint und PDF-Angebote sollen durchsuchbar werden; HR- und M&A-Ordner liegen auf demselben Tenant.',
      steps: [
        {
          stepNumber: 1,
          title: 'Quellen inventarisieren & bereinigen',
          detail: 'Alle Ordner mit „_ALT“, „Entwurf“ oder Stand vor 2023 werden von der Indizierung ausgeschlossen.',
        },
        {
          stepNumber: 2,
          title: 'Strukturiertes Chunking + Metadaten',
          detail: 'Dokumente werden abschnittsweise (~400 Tokens) mit Überlappung geteilt und tragen `abteilung`, `gueltig_ab` und `acl_gruppen`.',
        },
        {
          stepNumber: 3,
          title: 'Pre-Retrieval ACL-Filterung aktivieren',
          detail: 'Fragt Beraterin Anna an, prüft das Backend ihren Token und sucht ausschließlich in Chunks, auf die ihre Gruppen Leserecht haben.',
        },
        {
          stepNumber: 4,
          title: 'Zitation & Feedback-Schleife',
          detail: 'Jede Antwort zeigt anklickbare Quellen mit Stand-Datum und einen „Veraltet melden“-Button direkt an die Dokument-Owner.',
        },
      ],
    },
    praxisScenario: {
      title: 'Wissensbot verrät beinahe Vorstands-Boni',
      situation:
        'Im internen Test fragt ein Teammitglied nach „Sonderprämien Führungskräfte“ und der ungesicherte RAG-Prototyp zitiert fröhlich aus einem vertraulichen PDF eines geteilten Management-Laufwerks.',
      challenge:
        'Der zentrale Index wurde mit einem Admin-Dienstkonto befüllt, ohne die Original-Leserechte (ACLs) pro Nutzer mitzuprüfen.',
      solution:
        'Sofortiger Rollout-Stopp für allgemeine Indizes, Einführung von nutzerbezogener Pre-Filtering-RBAC, Trennung sensibler Mandanten und Audit-Test mit verbotenen Testfragen vor Wiederfreigabe.',
    },
    antiPatterns: [
      {
        title: 'Admin-Service-Account ohne Rechte-Sync',
        symptom: 'Ein zentraler Index saugt alle Dateien ab — alle Nutzenden teilen sich plötzlich dasselbe Wissensuniversum.',
        fix: 'ACLs zwingend mit indizieren und vor dem LLM-Aufruf hart filtern.',
      },
      {
        title: 'Prompt-Regel als Sicherheitskonzept',
        symptom: '„Sag keinem Mitarbeiter etwas über Gehälter!“ steht im System-Prompt.',
        fix: 'Vertrauliche Texte dürfen gar nicht erst ins Kontextfenster des Modells gelangen.',
      },
    ],
    drills: [
      {
        id: 'F3-D1',
        question: 'Warum reicht es nicht, im System-Prompt zu schreiben: „Gib vertrauliche HR-Dokumente nur an Führungskräfte weiter“?',
        options: [
          {
            id: 'a',
            label: 'Weil das LLM Texte im Kontextfenster durch geschickte Rückfragen (Prompt Injection) doch preisgeben kann — Sicherheit muss vor dem Abruf über RBAC/ACL filtern.',
            rationale: 'Absolut richtig! Was technisch gar nicht erst in den Kontext geladen wird, kann auch nicht versehentlich oder per Angriff verraten werden.',
          },
          {
            id: 'b',
            label: 'Weil System-Prompts nach 10 Nachrichten automatisch gelöscht werden.',
            rationale: 'Nicht die Hauptursache — das Kernproblem ist die fehlende technische Zugriffskontrolle im Retrieval.',
          },
          {
            id: 'c',
            label: 'Es reicht völlig aus, solange man Temperatur 0 einstellt.',
            rationale: 'Falsch! Temperatur steuert Wortwahrscheinlichkeiten, keine Zugriffsberechtigungen.',
          },
        ],
        correctOptionId: 'a',
        takeaway: 'Zugriffsrechte gehören technisch in den Datenabruf (Pre-Retrieval Filter), niemals als Bitte in den Prompt.',
      },
      {
        id: 'F3-D2',
        question: 'Der Wissensbot liefert plötzlich widersprüchliche Reisekosten-Sätze von 2021 und 2026. Was ist die Hauptursache?',
        options: [
          {
            id: 'a',
            label: 'Das LLM ist zu klein und braucht Fine-Tuning.',
            rationale: 'Falsch. Das LLM liest lediglich das, was die unaufgeräumte Datenbasis ihm hinlegt.',
          },
          {
            id: 'b',
            label: 'Mangelnde Daten-Readiness: veraltete Dokumente im Index, fehlende Gültigkeits-Metadaten und kein Lifecycle-Prozess.',
            rationale: 'Treffer! Ohne kuratierte Quellen, Datums-Metadaten und Lösch-Sync kämpft das Modell mit widersprüchlichen Wahrheiten.',
          },
          {
            id: 'c',
            label: 'Zu wenige Tokens im Ausgabefeld.',
            rationale: 'Hat keinen Einfluss auf widersprüchliche Quelldokumente.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Datenhygiene und Metadaten (Stand, Status, Owner) sind Pflicht vor jedem RAG-Rollout.',
      },
    ],
    practiceTask: {
      title: 'Daten-Readiness- & Security-Checkliste für Enterprise-RAG',
      scenario: 'Eure Rechts- und HR-Abteilung möchte ein gemeinsames RAG-Wissensportal für 800 Mitarbeitende auf SharePoint- und Confluence-Basis aufbauen.',
      prompt:
        'Erstelle ein kompaktes Readiness-Briefing (4 Bausteine) für das Projektteam: Wie stellst du Dokumenten-Qualität, Tabellen-Lesbarkeit, RBAC/ACL-Sicherheit und laufende Aktualisierung sicher?',
      placeholder:
        '1. Quellen-Hygiene & Governance:\n2. Aufbereitung (Chunking/Tabellen/Metadaten):\n3. Zugriffsrechte (RBAC/ACL):\n4. Aktualisierungs- & Lösch-Prozess:',
      successCriteria: [
        'Klare Regel für Dokumentenbereinigung / Status „Freigegeben“ & fachliche Owner',
        'Saubere Aufbereitung mit Metadaten (Stand, Bereich, Struktur/Tabellen)',
        'Technische RBAC/ACL-Filterung vor der Kontext-Übergabe ans LLM',
        'Automatischer Update- und Lösch-Sync inkl. Rückmeldekanal bei Fehlern',
      ],
      sampleSolution:
        'Enterprise-RAG Readiness-Plan:\n1. Quellen-Hygiene: Nur Dokumente im Status „Freigegeben“ mit benanntem Fach-Owner werden indiziert; Entwürfe und Archive (< 2024) bleiben draußen.\n2. Context Engineering: Strukturerhaltendes Chunking (Überschriften + komplette Tabellen zusammenhalten) mit Pflicht-Metadaten (`quelle`, `stand_datum`, `gueltigkeitsbereich`, `acl_gruppen`).\n3. Rechte-Architektur (RBAC/ACL): Jeder Suchaufruf übergibt die Nutzer-Rollen an den Index-Filter (Pre-Retrieval Filtering). Sensible HR-/Rechtsakten landen nur bei berechtigten Personen überhaupt im Kontext.\n4. Freshness-Pipeline: Webhook-/Delta-Sync alle 15 Minuten übernimmt Updates und entfernt gelöschte Dateien sofort aus dem Vektor-Index; jede Antwort zeigt Link + Stand-Datum.',
      evaluationKeywords: ['owner', 'metadaten', 'chunk', 'rbac', 'acl', 'filter', 'sync', 'lösch', 'entwurf', 'datum'],
    },
  },
  {
    id: 'F2',
    tier: 1,
    tierLabel: 'Tier 1 · Fundamente im Projekt',
    title: 'Task-Dekomposition & Strukturierte I/O-Kontrakte',
    shortTitle: 'Dekomposition & I/O',
    subtitle: 'Große diffuse Aufgaben in prüfbare Arbeitspakete schneiden und Ein-/Ausgaben vertraglich festnageln.',
    durationMinutes: 20,
    prerequisites: ['F1'],
    layout: { x: 80, y: 665 },
    labId: 'io-contract-builder',
    labTitle: 'Mini-Lab: Gott-Prompt zerlegen & I/O-Kontrakt testen',
    plainExplanation: [
      '„Lies diese 40-seitige Ausschreibung, bewerte alle Risiken, prüfe die Kalkulation und schreib das fertige Angebot“ — ein einziger riesiger Prompt für alles scheitert regelmäßig an Unschärfe, vergessenen Kriterien und nicht prüfbaren Textwänden.',
      'Task-Dekomposition bedeutet das gleiche Prinzip wie gute Projektarbeit: Du zerlegst die Gesamtaufgabe in wenige, fachlich sauber getrennte Einzelschritte — z. B. erst Anforderungen extrahieren, dann gegen Pflichtkriterien abgleichen, danach einen strukturierten Entwurf für die Fachabteilung bauen.',
      'Jeder Schritt bekommt einen klaren I/O-Kontrakt (Input/Output-Vertrag): Was exakt geht hinein? Welches exakte JSON-Schema mit Typen, Pflichtfeldern und Fehlercodes kommt heraus? So lassen sich einzelne Schritte unabhängig testen, austauschen und im Fehlerfall sofort reparieren.',
      'Für maximale Stabilität kombiniert man drei Techniken: saubere Rollentrennung (System-Anweisung vs. Nutzer-/Dokumenten-Input vs. Tool-Ergebnis), 2–4 präzise Few-Shot-Beispiele für knifflige Grenzfälle statt endloser Prosa-Regeln (Zero-Shot) sowie native Structured Outputs auf API-Ebene, die das JSON-Schema technisch erzwingen.',
    ],
    analogy: {
      title: 'Standardisierte Baupläne statt Zuruf auf der Baustelle',
      description:
        'Du rufst nicht „Baut mir ein Haus!“, sondern vergibst getrennte Gewerke mit klaren Übergabeprotokollen: Fundament nach DIN-Maß, dann Rohbau, dann Abnahme — erst bei grünem Häkchen startet das nächste Gewerk.',
    },
    keyTerms: ['io-kontrakt', 'structured-outputs', 'few-shot', 'json', 'context-engineering', 'fehlerkette'],
    framework: {
      title: 'Die 3 Regeln sauberer Dekomposition',
      summary: 'So schneidest du Aufgaben weder zu groß (Mega-Prompt) noch zu kleinteilig (Fehlerketten-Falle).',
      pillars: [
        {
          title: '1. Ein Schritt = eine kognitive Aufgabe',
          description: 'Trennen zwischen Extrahieren (Was steht im Text?), Bewerten (Erfüllt es Regel X?) und Formulieren (Kundentext verfassen).',
          pmTakeaway: 'Trennung von Faktensammlung und Bewertung erhöht Genauigkeit messbar.',
        },
        {
          title: '2. Harte I/O-Kontrakte an jeder Nahtstelle',
          description: 'Jeder Baustein definiert Pflichtfelder, erlaubte Enum-Werte, Zeichenlimits und einen expliziten Fehler-/Unsicherheitsstatus.',
          pmTakeaway: 'Kein Übergang ohne maschinenprüfbares Output-Format.',
        },
        {
          title: '3. Modular testen & tauschen',
          description: 'Wenn die Risiko-Bewertung schwächelt, verbesserst du gezielt Schritt 2, ohne Schritt 1 oder Schritt 3 anzufassen.',
          pmTakeaway: 'Schnellere Wartung und klare Verantwortlichkeit im Team.',
        },
      ],
    },
    workedExample: {
      title: 'RFP-/Ausschreibungs-Analyse in 3 saubere Kontrakte schneiden',
      context: 'Das Bid-Management prüft wöchentlich 50-seitige Kunden-Ausschreibungen unter Zeitdruck.',
      steps: [
        {
          stepNumber: 1,
          title: 'Schritt A — Extraktion (I/O-Kontrakt 1)',
          detail: 'Input: Kapitel des RFP. Output: JSON-Liste aller K.O.-Kriterien inklusive Textstelle & Seitenzahl.',
        },
        {
          stepNumber: 2,
          title: 'Schritt B — Abgleich (I/O-Kontrakt 2)',
          detail: 'Input: K.O.-Liste + interne Produktmatrix aus RAG. Output: Ampel (`erfüllt | teilweise | offen`) + Begründung je Punkt.',
        },
        {
          stepNumber: 3,
          title: 'Schritt C — Executive-Brief (I/O-Kontrakt 3)',
          detail: 'Input: Ampel-JSON. Output: 1-seitige Go/No-Go-Vorlage für das Bid-Board inklusive offener Rückfragen an den Kunden.',
        },
        {
          stepNumber: 4,
          title: 'Wartungs-Vorteil im Alltag',
          detail: 'Fehlt ein K.O.-Kriterium, sieht das Team sofort in Schritt A nach; stimmt eine Produktzuordnung nicht, prüft man Schritt B.',
        },
      ],
    },
    praxisScenario: {
      title: 'Mega-Prompt zerbricht nach Modell-Update',
      situation:
        'Ein Team hat einen 4-seitigen All-in-One-Prompt geschrieben, der gleichzeitig übersetzt, klassifiziert, priorisiert und eine Antwortmail entwirft. Nach einem kleinen Prompt-Wunsch bricht plötzlich die Priorisierung weg.',
      challenge:
        'Alles hängt mit allem zusammen; niemand erkennt, welche Anweisung welche Nebenwirkung auslöst.',
      solution:
        'Aufspaltung in 2 klar getrennte Schritte (1. Strukturierte Analyse & Klassifikation als JSON, 2. Antwort-Entwurf auf Basis des validierten JSON) mit klaren Testfällen je Schritt.',
    },
    antiPatterns: [
      {
        title: 'Gott-Prompt („Mach alles auf einmal“)',
        symptom: 'Ein einziger Prompt enthält 18 widersprüchliche Regeln, soll rechnen, bewerten und schön formulieren.',
        fix: 'In 2–3 fokussierte Aufgaben mit festen Zwischenergebnissen aufteilen.',
      },
      {
        title: 'Over-Splitting (Mikro-Ketten ohne Nutzen)',
        symptom: 'Man zerlegt einen simplen 5-Feld-Steckbrief in 7 getrennte LLM-Aufrufe und erzeugt unnötige pⁿ-Fehler und Latenz.',
        fix: 'Zusammenhängende Extraktionen in einem Schema bündeln; erst bei getrennten Denkaufgaben teilen.',
      },
    ],
    drills: [
      {
        id: 'F2-D1',
        question: 'Warum trennt man bei komplexen Analysen „Fakten extrahieren“ und „Risiko bewerten“ in zwei Schritte mit I/O-Kontrakt?',
        options: [
          {
            id: 'a',
            label: 'Weil ein Modell grundsätzlich keine zwei Sätze hintereinander lesen kann.',
            rationale: 'Falsch — es geht um Qualitätskontrolle und Nachprüfbarkeit, nicht um Leseunfähigkeit.',
          },
          {
            id: 'b',
            label: 'Damit Fakten zuerst mit Quellenbeleg sauber gesichert und durch Code/Mensch prüfbar werden, bevor die Bewertung darauf aufbaut.',
            rationale: 'Richtig! Zudem lässt sich jeder Baustein separat mit Golden-Dataset-Fällen testen und optimieren.',
          },
          {
            id: 'c',
            label: 'Um mehr API-Aufrufe zu erzeugen.',
            rationale: 'Das Gegenteil ist der Fall — man teilt nur dort, wo Qualitätsgewinn und Prüfbarkeit den Zusatzschritt rechtfertigen.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Saubere Schnittstellen zwischen Extraktion und Bewertung machen KI-Systeme debugbar und prüfbar.',
      },
      {
        id: 'F2-D2',
        question: 'Welcher Bestandteil gehört zwingend in einen guten I/O-Kontrakt zwischen zwei KI-Schritten?',
        options: [
          {
            id: 'a',
            label: 'Nur ein höflicher Satz wie „Bitte gib das ordentlich formatiert zurück“.',
            rationale: 'Zu vage — damit kann kein Folgesystem verlässlich arbeiten.',
          },
          {
            id: 'b',
            label: 'Pflichtfelder, Datentypen, feste Auswahlwerte (Enums) sowie ein explizites Konfidenz-/Fehlerfeld für unklare Fälle.',
            rationale: 'Genau richtig! So erkennt die Validierung sofort, ob der Output vollständig und verarbeitbar ist.',
          },
          {
            id: 'c',
            label: 'Die komplette Historie aller früheren Chat-Sessions.',
            rationale: 'Das bläht das Kontextfenster unnötig auf und verschlechtert die Qualität.',
          },
        ],
        correctOptionId: 'b',
        takeaway: 'Ein guter I/O-Kontrakt beschreibt Struktur, Grenzen und Ausnahmefälle unmissverständlich.',
      },
    ],
    practiceTask: {
      title: 'I/O-Kontrakt & Schnittplan für Bewerbungs-Vorscreening (mit Governance-Fokus)',
      scenario: 'Ein HR-Team möchte eingehende Projektmanager-CVs gegen eine Anforderungsmatrix abgleichen — wohlgemerkt nur als strukturierte Entscheidungsvorbereitung für Menschen, ohne automatische Absagen.',
      prompt:
        'Zerlege die Aufgabe in 2–3 saubere Schritte (Dekomposition) und definiere für einen der Übergänge einen konkreten I/O-Kontrakt (Input, Output-Felder inkl. Typen, Fallback bei Lücken).',
      placeholder:
        'Schritt-Aufteilung:\n1. ...\n2. ...\nI/O-Kontrakt für Schritt 1 -> 2:\n- Input: ...\n- Output-Felder: ...\n- Umgang mit fehlenden Infos / Fairness-Schutz: ...',
      successCriteria: [
        'Sinnvolle 2–3-stufige Dekomposition (z. B. neutrale Fakten-Extraktion vor Kriterien-Abgleich)',
        'Konkreter I/O-Kontrakt mit mindestens 4 definierten Output-Feldern und Typen/Enums',
        'Expliziter Schutz gegen Halluzination / fehlende Angaben (null / „nicht belegt“ + Belegstelle)',
        'Klare Mensch-Entscheidung gewahrt (Vorbereitung statt automatischer Ablehnung)',
      ],
      sampleSolution:
        'Dekomposition „Strukturierte CV-Vorbereitung (Decision Support)“:\n1. Schritt (Extraktion): Auslesen rein beruflicher Qualifikationen (Zertifikate, Branchen, Projektgrößen, Sprachkenntnisse) ohne persönliche/demografische Merkmale.\n2. Schritt (Kriterien-Match): Abgleich der extrahierten Fakten gegen die Stellen-Kriterien (`Muss` / `Soll`) inklusive Belegstelle.\n3. Schritt (Recruiter-Brief): Kompakte Interview-Leitfragen zu offenen Lücken.\n\nI/O-Kontrakt Schritt 1 -> Schritt 2:\n- Input: Anonymisierter Lebenslauftext.\n- Output (JSON): `kandidat_ref` (String), `erfahrung_jahre` (Number | null), `zertifizierungen` (Array<String>), `erfüllte_kriterien` (Array<{kriterium: String, status: "belegt" | "teilweise" | "nicht_belegt", beleg: String | null}>).\n- Fallback: Ist eine Qualifikation nicht explizit genannt -> `"nicht_belegt"`, niemals schätzen. Finale Einladung trifft immer der Recruiter.',
      evaluationKeywords: ['schritt', 'extraktion', 'abgleich', 'json', 'feld', 'status', 'beleg', 'null', 'mensch'],
    },
  },
];
