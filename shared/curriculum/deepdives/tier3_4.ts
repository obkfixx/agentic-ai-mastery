import type { ModuleDeepDive } from '../../types.js';

export const TIER_3_4_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'A1',
    architectureSummary:
      'Damit KI-Systeme im Unternehmen nicht nur Text erzeugen, sondern echte Daten lesen oder Entwürfe anlegen können, trennt das Model Context Protocol (MCP) das Sprachmodell sauber von Ihren Fachsystemen. Ein zentrales MCP-Gateway prüft vor jedem einzelnen Zugriff außerhalb des Prompts, ob die delegierte Benutzerberechtigung passt, ob es sich um einen Lese- oder Schreibvorgang handelt und ob eine menschliche Freigabe (HITL) nötig ist. Das Modell schlägt also immer nur eine Aktion vor — die tatsächliche Freigabe, Budgetprüfung und Protokollierung liegt vollständig in Ihrer kontrollierten Infrastruktur.',
    mustKnowTakeaways: [
      'MCP wirkt als universeller „USB-C-Stecker“ zwischen KI-Modellen und Unternehmens-APIs: einmal sauber anbinden statt für jedes Modell neue Sonder-Plugins bauen.',
      'Pro Agent nur 4–7 scharf zugeschnittene Werkzeuge bereitstellen — niemals generischen Datenbank-Vollzugriff oder pauschale Admin-Tokens („*“).',
      'Computer Use bzw. Browser-Agenten sind deutlich langsamer, fehleranfälliger und teurer als direkte APIs; sie gehören ausschließlich als Übergangslösung an Legacy-Systeme ohne Schnittstelle.',
      'Jeder KI-Agent braucht eine eigene Non-Human Identity (NHI) mit nachvollziehbarem Verantwortlichen, Ablaufdatum und delegierten Nutzerrechten.',
    ],
    devTranslations: [
      {
        devSays: 'MCP statt proprietärer Vendor-Plugins',
        plainMeaning:
          'Ein offener Standard (Model Context Protocol), der KI-Systeme wie ein USB-C-Stecker an CRM, ERP oder Ticketsysteme anschließt — unabhängig vom Modellanbieter.',
        businessImpact:
          'Vermeidet Vendor Lock-in: Wenn Sie morgen das Sprachmodell wechseln, bleiben Ihre geprüften Schnittstellen und Sicherheitsregeln unverändert nutzbar.',
      },
      {
        devSays: 'Computer Use / Browser-Agent',
        plainMeaning:
          'Die KI steuert Programme über Bildschirmfotos, Mausklicks und Tastatureingaben wie ein Mensch statt über eine strukturierte Datenschnittstelle (API).',
        businessImpact:
          'Nur als Legacy-Fallback sinnvoll, wenn keine API existiert: jeder UI-Relaunch kann Klickpfade brechen, die Latenz steigt stark und das Fehlerrisiko ist höher als bei MCP/API.',
      },
      {
        devSays: 'Non-Human Identity (NHI) & OAuth-Delegation',
        plainMeaning:
          'Der Agent erhält kein geteiltes Menschen-Passwort und keinen Super-Admin-Schlüssel, sondern eine eigene Maschinen-Identität und handelt immer nur im Rahmen der Rechte des jeweiligen Nutzers.',
        businessImpact:
          'Schützt vor unbemerkter Rechte-Ausweitung und macht im Audit eindeutig nachvollziehbar, wer (Mensch + Agent) wann auf welche Daten zugegriffen hat.',
      },
      {
        devSays: 'Read-Only- vs. Write-Scopes',
        plainMeaning:
          'Technische Trennung zwischen reinem Lesen (z. B. Kundenstatus abrufen) und verändernden Schreibaktionen (z. B. Bestellung anlegen, Rabatt buchen oder löschen).',
        businessImpact:
          'Senkt das Schadensrisiko drastisch: Starten Sie in Wave 1 mit Read-Only oder „Draft“-Schreibrechten und schalten Sie produktive Änderungen erst hinter harten Betragsgrenzen und HITL frei.',
      },
    ],
    blueprint: {
      title: 'MCP-Zugriffs- & Berechtigungs-Policy',
      filename: 'mcp-permission-policy.json',
      format: 'json',
      subtitle:
        'Beispiel einer produktiven Gateway-Konfiguration zwischen Agenten und Fachsystemen — geprüft vor jedem Tool-Aufruf.',
      code: `{
  "protocol": "mcp/2026-07-28",
  "transport": "streamable-http-stateless",
  "identity": {
    "type": "non-human-identity",
    "authMode": "oauth2.1-delegated-user-scope",
    "forbidWildcardScopes": true
  },
  "fallbackChannel": {
    "computerUseAllowed": false,
    "reason": "Legacy-UI nur per Ausnahmeantrag"
  },
  "tools": [
    { "name": "read_user_licenses", "scope": "it:licenses:read", "mode": "read" },
    { "name": "create_order_draft", "scope": "orders:draft", "mode": "write", "hitlAboveEuro": 1200 },
    { "name": "run_raw_sql", "mode": "blocked" }
  ],
  "auditLog": { "immutable": true, "maskPii": true }
}`,
      annotations: [
        {
          label: 'identity / forbidWildcardScopes',
          explanation:
            'Verhindert geteilte Super-Admin-Schlüssel: Der Agent nutzt eine eigene Maschinen-Identität (NHI) und übernimmt exakt nur die Rechte des eingeloggten Nutzers.',
        },
        {
          label: 'fallbackChannel.computerUseAllowed',
          explanation:
            'Macht den GUI-Klick-Fallback zur bewussten Ausnahme. Standard bleibt immer eine stabile API-/MCP-Verbindung.',
        },
        {
          label: 'tools (read / write / blocked)',
          explanation:
            'Trennt harmlose Lesezugriffe, freigabepflichtige Schreibentwürfe (HITL ab 1.200 €) und pauschal gesperrte Hochrisiko-Werkzeuge wie freies SQL.',
        },
        {
          label: 'auditLog',
          explanation:
            'Jeder Aufruf wird unveränderlich protokolliert — gleichzeitig werden personenbezogene Daten in den Logs maskiert (DSGVO-Schutz).',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Handelt unser Agent über eine eigene Non-Human Identity mit delegierten Nutzerrechten — oder steckt dahinter ein zentraler Service-Account mit breiten Admin-Rechten?',
        goodAnswer:
          'Eigene NHI mit OAuth-Delegation, kein Wildcard-Scope („*“), eindeutiger technischer Owner und automatische Trennung zwischen Lese- und Schreib-Scopes im Gateway.',
        redFlag:
          '„Für den Piloten geben wir dem Bot erstmal einen gemeinsamen Admin-API-Key, die Feingranularität machen wir später.“',
      },
      {
        question:
          'Welche Aktionen binden wir stabil über MCP/APIs an — und warum ist an Stellen mit Computer Use tatsächlich keine Schnittstelle verfügbar?',
        goodAnswer:
          'Klare Begründung pro Legacy-System ohne API, isolierte Browser-Sandbox mit strengem Klick-/Domain-Allowlist und langfristiger Ablöseplan durch API oder MCP.',
        redFlag:
          '„Computer Use geht für alles, dann müssen wir nicht erst mit der IT über Schnittstellen reden.“',
      },
      {
        question:
          'Wo genau werden Betragsgrenzen, Blocklisten und menschliche Freigaben (HITL) erzwungen: im System-Prompt oder deterministisch außerhalb des Modells?',
        goodAnswer:
          'Im zentralen MCP-Gateway bzw. Backend-Code mit Schema-Validierung und unveränderlichem Audit-Log — der Prompt enthält nur hilfreiche Hinweise, nie die einzige Schranke.',
        redFlag:
          '„Wir schreiben in den Prompt in Großbuchstaben, dass er niemals mehr als 1.200 € buchen oder Daten löschen darf.“',
      },
    ],
    dialogueCheck: {
      title: 'Dev- & Vendor-Dialog: Schnittstellen & Zugriffsrechte',
      description:
        'Wie reagieren Sie souverän auf typische Aussagen in Architektur- und Anbieter-Gesprächen?',
      scenarios: [
        {
          id: 'A1-DLG-1',
          speakerRole: 'SaaS-Anbieter (Sales Engineer)',
          statement:
            '„Vergessen Sie aufwendige API-Projekte — unser Browser-Agent klickt sich per Computer Use einfach direkt durch Ihr ERP-System wie ein Sachbearbeiter.“',
          options: [
            {
              id: 'a',
              label:
                '„Perfekt, dann sparen wir uns die IT-Abstimmung komplett und stellen sofort den gesamten Einkauf auf Klick-Agenten um.“',
              rationale:
                'Ignoriert das hohe Ausfall- und Wartungsrisiko bei jedem UI-Update sowie fehlende granulare Rechte- und Audit-Kontrolle im Kernprozess.',
            },
            {
              id: 'b',
              label:
                '„Für eine isolierte Legacy-Maske ohne API prüfen wir das gern als Übergangslösung mit engen Grenzen. Für Kernprozesse wollen wir aber stabile MCP-/API-Schnittstellen mit definierten Read/Write-Scopes.“',
              rationale:
                'Richtige Einordnung: API/MCP ist der belastbare Standard; Computer Use bleibt begründeter Legacy-Fallback mit Schutzplanken.',
            },
            {
              id: 'c',
              label:
                '„Computer Use ist grundsätzlich verboten — selbst für eine alte Intranet-Anwendung ohne jede API.“',
              rationale:
                'Zu dogmatisch: Als klar begrenzter Fallback für Read- oder Draft-Schritte an Altsystemen kann Computer Use pragmatisch Zeit brücken.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'A1-DLG-2',
          speakerRole: 'Backend-Entwickler',
          statement:
            '„Am schnellsten ist es, wenn ich dem MCP-Server einfach ein generisches run_sql-Tool mit Read/Write-Zugang gebe — dann kann der Agent jede Frage selbst lösen.“',
          options: [
            {
              id: 'a',
              label:
                '„Gute Idee, dann müssen wir nie wieder neue Schnittstellen nachbauen.“',
              rationale:
                'Schafft ein massives Sicherheits- und Datenleck-Risiko: Ein einziger manipulierter Prompt kann beliebige Tabellen auslesen oder zerstören.',
            },
            {
              id: 'b',
              label:
                '„Okay, aber schreib bitte in den System-Prompt, dass keine DELETE-Befehle ausgeführt werden dürfen.“',
              rationale:
                'Prompt-Verbote sind keine verlässliche Sicherheitsgrenze und lassen sich durch Prompt Injection oder Fehlinterpretation aushebeln.',
            },
            {
              id: 'c',
              label:
                '„Lieber 4–7 eng zugeschnittene MCP-Tools mit festem Schema, getrennten Read-/Write-Scopes und delegierter Nutzer-Identität — freies SQL blocken wir im Gateway.“',
              rationale:
                'Trifft das Least-Privilege-Prinzip exakt: enges Tool-Design macht Fehler und Angriffe kalkulierbar und prüfbar.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'A1-DLG-3',
          speakerRole: 'IT-Projektleiter',
          statement:
            '„Unser externer Partner schlägt sein eigenes Plugin-Format vor. MCP brauchen wir doch noch nicht, das kostet nur extra Zeit.“',
          options: [
            {
              id: 'a',
              label:
                '„Lasst uns prüfen, wie groß der Mehraufwand für MCP wirklich ist: Ein offener Standard schützt uns vor Lock-in, bündelt Auth und Logging im Gateway und lässt sich bei jedem Modellwechsel weiter nutzen.“',
              rationale:
                'Verbindet Pragmatismus mit langfristiger Architektur-Souveränität: Schnittstellen-Investitionen zahlen auf alle künftigen Modelle ein.',
            },
            {
              id: 'b',
              label:
                '„Stimmt, wir bauen lieber schnell für jedes Modell einen eigenen Adapter, Zeit ist wichtiger als Wartbarkeit.“',
              rationale:
                'Erzeugt doppelten Integrations- und Prüfaufwand bei jedem Anbieter- oder Modellwechsel.',
            },
            {
              id: 'c',
              label:
                '„Wir stoppen das gesamte Projekt für sechs Monate, bis wir alle Unternehmens-APIs weltweit auf MCP migriert haben.“',
              rationale:
                'Überdimensioniert: MCP wird schrittweise für genau den konkreten Use Case über ein schlankes Gateway eingeführt.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'a1-mcp-spec',
        title: 'Model Context Protocol (MCP) Specification — Revision 2026-07-28',
        authorsOrOrg: 'Model Context Protocol / Anthropic & Community',
        year: '2026',
        kind: 'standard',
        url: 'https://modelcontextprotocol.io/specification/2026-07-28',
        relevance:
          'Aktuelle stateless Spezifikation (ohne Session-Handshake / Mcp-Session-Id, neu mit server/discover & subscriptions/listen) plus OAuth-2.1-Autorisierung (RFC 9728).',
        keyTakeaway:
          'Remote-MCP-Server nutzen stateless Streamable HTTP mit standardisierter OAuth-2.1-Token-Delegation — Sicherheit entsteht im Protokoll-Gateway, nicht im Prompt.',
      },
      {
        id: 'a1-mcp-python-sdk',
        title: 'Official MCP Python SDK',
        authorsOrOrg: 'Model Context Protocol',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/modelcontextprotocol/python-sdk',
        relevance:
          'Produktive Referenzimplementierung für MCP-Server, -Clients, Schema-Validierung und Ressourcen-/Tool-Definitionen in Python.',
        keyTakeaway:
          'Klare Input-Schemas pro Tool reduzieren Fehlaufrufe des Modells und erlauben deterministische Prüfung aller Pflichtparameter vor Ausführung.',
      },
      {
        id: 'a1-mcp-servers',
        title: 'Model Context Protocol Reference Servers',
        authorsOrOrg: 'Model Context Protocol',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/modelcontextprotocol/servers',
        relevance:
          'Praxisnahe Sammlung eng zugeschnittener Referenz-Server, die das Trennen von Lese- und Schreiboperationen demonstrieren.',
        keyTakeaway:
          'Pro Agent wenige, scharf abgegrenzte MCP-Tools (4–7 Stück) statt generischer SQL- oder Vollzugriffs-Schnittstellen bereitstellen.',
      },
      {
        id: 'a1-gemini-tools',
        title: 'Function Calling & Tools Documentation',
        authorsOrOrg: 'Google AI for Developers',
        year: '2025',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/tools',
        relevance:
          'Zeigt, wie moderne Modelle strukturierte Funktionsaufrufe vorschlagen, während die Ausführungshoheit vollständig im Backend-Code verbleibt.',
        keyTakeaway:
          'Das Modell erzeugt lediglich einen Tool-Vorschlag (Name + JSON-Argumente) — niemals führt es APIs direkt ohne Gateway-Prüfung aus.',
      },
    ],
  },
  {
    moduleId: 'G2',
    architectureSummary:
      'Ein belastbarer KI-Business-Case rechnet nicht in monatlichen Schlagwort-Budgets, sondern in Vollkosten pro Vorgang (Unit Economics). Die reinen Token-Kosten lassen sich durch drei Architektur-Hebel — Prompt Caching für gleichbleibende Kontextblöcke, Batch-Verarbeitung für unkritische Nachtläufe und zweistufiges Model Routing — meist drastisch senken. Entscheidend für die CFO-Freigabe sind jedoch die oft übersehenen Folgekosten: laufende Prüf- und Testpflege (Evals), Hosting sowie die menschliche Kontrollzeit (HITL) bei Ausnahmefällen.',
    mustKnowTakeaways: [
      'Prompt Caching senkt Kosten für wiederkehrende Dokumenten- und Regel-Präfixe um typischerweise 50–90 % — und beschleunigt zudem die Antwortzeit.',
      'Nicht zeitkritische Massenläufe (z. B. nächtliche Zusammenfassungen oder Datenbereinigung) kosten über Batch-APIs rund 50 % weniger.',
      'Model Routing lenkt ca. 80–90 % der Standardfälle auf günstige Flash-/Lite-Modelle und ruft teure Frontier-/Reasoning-Modelle nur bei hoher Komplexität auf.',
      'Rechnen Sie nie nur API-Tokens: HITL-Prüfzeit, 15–25 % jährliche Eval-/Wartungspauschale und ein konservativer Realisierungsfaktor (z. B. 60–70 %) entscheiden über den echten Payback.',
    ],
    devTranslations: [
      {
        devSays: 'Prompt Caching / Prefix Reuse',
        plainMeaning:
          'Der Anbieter merkt sich wiederkehrende Anfangsblöcke (z. B. lange Richtlinien oder Handbücher), sodass sie nicht bei jeder einzelnen Anfrage neu bezahlt und neu durchgerechnet werden müssen.',
        businessImpact:
          'Spart 50–90 % der Input-Kosten bei wissensintensiven Prompts und verkürzt spürbar die Wartezeit für Mitarbeitende.',
      },
      {
        devSays: 'Batch-API (asynchron)',
        plainMeaning:
          'Aufträge werden gesammelt und innerhalb von z. B. 24 Stunden im Hintergrund abgearbeitet statt in Echtzeit innerhalb weniger Sekunden.',
        businessImpact:
          'Sofort rund 50 % günstiger für alle Vorgänge ohne Live-Kundenkontakt — etwa Nachtläufe für Berichte, Klassifikationen oder Massen-Analysen.',
      },
      {
        devSays: 'Model Routing (Flash/Lite vs. Frontier/Reasoning)',
        plainMeaning:
          'Ein schneller, günstiger Vorprüfer entscheidet, ob eine Aufgabe mit einem kleinen Standardmodell lösbar ist oder ein großes Spitzenmodell mit tiefem Nachdenken braucht.',
        businessImpact:
          'Senkt variable KI-Ausgaben häufig um das 5- bis 15-Fache, ohne dass komplexe Ausnahmefälle an Qualität verlieren.',
      },
      {
        devSays: 'Hidden HITL- & Eval-Run-Costs',
        plainMeaning:
          'Der fortlaufende Aufwand für menschliche Stichproben, Nachbesserung bei Ausnahmen sowie das Pflegen automatischer Testsets (Evals) nach jedem Modell-Update.',
        businessImpact:
          'Ein scheinbar günstiger Bot wird unrentabel, wenn Fachkräfte 40 % der Ergebnisse aufwendig nachprüfen müssen — deshalb gehören diese Kosten von Tag 1 in den CFO-One-Pager.',
      },
    ],
    blueprint: {
      title: 'FinOps-Routing- & Vollkosten-Konfiguration',
      filename: 'finops-routing-config.json',
      format: 'json',
      subtitle:
        'Steuert kosteneffizientes Model Routing, Rabatt-Mechanismen, Vollkosten-Kalkulation und harte Monatsbudgets.',
      code: `{
  "useCase": "support-triage-eu",
  "routing": {
    "defaultTier": "fast-lite",
    "defaultShareTarget": 0.85,
    "escalateTo": "frontier-reasoning",
    "escalateWhen": "confidence < 0.80 || multi_step_policy"
  },
  "costOptimization": {
    "promptCaching": { "enabled": true, "cacheStaticPrefix": true, "expectedDiscountPct": 70 },
    "batchApi": { "enabledFor": "nightly_summaries", "discountPct": 50 }
  },
  "fullCostAccounting": {
    "includeHitlMinutesPerReview": 1.5,
    "evalMaintenanceReservePct": 20,
    "realizationFactor": 0.65
  },
  "budgetGuard": { "monthlySoftLimitEuro": 4000, "hardStopEuro": 5000 }
}`,
      annotations: [
        {
          label: 'routing',
          explanation:
            '85 % der Routineanfragen laufen über ein günstiges Schnellmodell; nur unsichere oder komplexe Sonderfälle eskalieren zum teuren Reasoning-Modell.',
        },
        {
          label: 'costOptimization',
          explanation:
            'Aktiviert beide großen FinOps-Hebel technisch: Prefix-Caching für wiederkehrende Richtlinien (-70 %) und Batch-API für nächtliche Läufe (-50 %).',
        },
        {
          label: 'fullCostAccounting',
          explanation:
            'Macht die wahren Betriebskosten sichtbar: Prüfzeit der Fachabteilung, 20 % laufende Eval-Pflege und ein konservativer Realisierungsfaktor von 65 %.',
        },
        {
          label: 'budgetGuard',
          explanation:
            'Verhindert böse Monatsrechnungen durch eine Frühwarnung bei 4.000 € und einen technischen Deckel bei 5.000 €.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Welcher Anteil der Anfragen geht über günstige Fast-/Lite-Modelle, was wird gecacht und was läuft günstig über Batch-APIs statt im Live-Spitzenmodell?',
        goodAnswer:
          'Konkrete Routing-Quote (z. B. 80–90 % Fast-Tier), stabiles Prompt-Prefix für 50–90 % Cache-Rabatt und klare Trennung zwischen Echtzeit- und Nachtlauf-Prozessen.',
        redFlag:
          '„Wir schicken einfach alles ans größte verfügbare Reasoning-Modell, die Token-Preise fallen ja sowieso irgendwann.“',
      },
      {
        question:
          'Enthält die Business-Case-Rechnung die menschliche Prüfzeit (HITL), laufende Eval-Wartung und einen realistischen Adoptionsfaktor — oder nur gesparte Brutto-Minuten mal Token-Preis?',
        goodAnswer:
          'Vollkosten pro Vorgang inkl. Ausnahmebearbeitung (Review-Quote × Prüfminuten × Stundensatz), 15–25 % Eval-/Run-Budget und vorsichtiger Realisierungsquote.',
        redFlag:
          '„100 % der Mitarbeitenden nutzen es ab Tag 1, prüfen dauert 0 Minuten und die Tokens kosten fast nichts — Payback sind 6 Wochen.“',
      },
      {
        question:
          'Wie schnell erkennen und stoppen wir einen Kosten-Ausreißer, wenn eine Endlosschleife oder ein neues Modell die Ausgaben verdreifacht?',
        goodAnswer:
          'Harte Budget-Limits pro Use Case und pro Monat im LLM-Gateway mit automatischen Alerts bei z. B. 80 % und definiertem Fallback auf Standard- oder Wartemodus.',
        redFlag:
          '„Das merken wir spätestens, wenn Anfang des nächsten Monats die Provider-Rechnung bei der Buchhaltung eingeht.“',
      },
    ],
    dialogueCheck: {
      title: 'CFO- & Architektur-Dialog: FinOps & Business Case',
      description:
        'Testen Sie Ihre Argumentation, wenn Kostenoptimierung oder zu optimistische ROI-Versprechen auf dem Tisch liegen.',
      scenarios: [
        {
          id: 'G2-DLG-1',
          speakerRole: 'KI-Lead im Steering Committee',
          statement:
            '„Um die Qualität hochzuhalten, routen wir alle 10.000 täglichen Ticket-Klassifikationen direkt über das stärkste Reasoning-Modell — Caching lohnt sich kaum.“',
          options: [
            {
              id: 'a',
              label:
                '„Einverstanden, Qualität geht vor — die Kosten diskutieren wir erst, wenn wir alle Abteilungen ausgerollt haben.“',
              rationale:
                'Bei 10.000 Vorgängen pro Tag multipliziert fehlendes Routing und Caching die variablen Kosten unnötig und kann den gesamten Payback zerstören.',
            },
            {
              id: 'b',
              label:
                '„Dann ersetzen wir das Reasoning-Modell pauschal überall durch das allerkleinste Modell, egal wie viele Fehler passieren.“',
              rationale:
                'Ohne abgestuftes Routing steigen Fehler- und menschliche Nachprüfkosten (HITL) stark an, was die Token-Ersparnis wieder auffrisst.',
            },
            {
              id: 'c',
              label:
                '„Lasst uns im Eval testen, ob 80–90 % mit einem Lite-/Fast-Modell dieselbe Trefferquote erreichen, wiederkehrende Richtlinien per Prompt Caching vorhalten und nur echte Zweifelsfälle eskalieren.“',
              rationale:
                'Verbindet Qualitätssicherung per Eval mit den stärksten FinOps-Hebeln (Routing + Caching) auf Basis realer Zahlen.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'G2-DLG-2',
          speakerRole: 'Fachbereichsleiter (Sponsor)',
          statement:
            '„Der Anbieter rechnet vor: 5 Minuten gespart mal 2.000 Fälle sind 10.000 Minuten — bei 2 Cent Token-Kosten amortisiert sich das in zwei Monaten!“',
          options: [
            {
              id: 'a',
              label:
                '„Guter Startwert, aber für den CFO fehlen drei Positionen: ein konservativer Realisierungsfaktor, die menschliche Prüfzeit bei Ausnahmen und laufende Kosten für Hosting sowie Eval-Pflege.“',
              rationale:
                'Verwandelt eine optimistische Vertriebsrechnung in einen prüfbaren, CFO-tauglichen Business Case ohne das Projekt unnötig abzuwürgen.',
            },
            {
              id: 'b',
              label:
                '„Fantastisch, wir geben die zwei Monate Payback genau so ungeprüft in die Vorstandsvorlage.“',
              rationale:
                'Reißt spätestens im Review nach Tag 90 eine Glaubwürdigkeitslücke, wenn HITL-Aufwand, Adoption und Fixkosten fehlen.',
            },
            {
              id: 'c',
              label:
                '„Anbieter-Rechnungen stimmen grundsätzlich nie, wir stoppen den Business Case sofort.“',
              rationale:
                'Verzichtet auf gute Use Cases, statt die Annahmen sauber durch Sensitivitäten und echte Pilotdaten zu ersetzen.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'G2-DLG-3',
          speakerRole: 'FinOps-Controller',
          statement:
            '„Unser nächtlicher Berichtslauf über 50.000 Dokumente sprengt das Live-API-Budget — sollen wir das Volumen halbieren?“',
          options: [
            {
              id: 'a',
              label:
                '„Ja, einfach jedes zweite Dokument überspringen — Hauptsache die Rechnung bleibt klein.“',
              rationale:
                'Schädigt die Datenqualität massiv, obwohl ein sauberer technischer Kostenhebel für nicht-zeitkritische Jobs existiert.',
            },
            {
              id: 'b',
              label:
                '„Vor einer Kürzung stellen wir den Nachtlauf auf Batch-API (-50 %) um, aktivieren Prompt Caching für feste Anweisungen und prüfen ein kleineres Modell im Eval.“',
              rationale:
                'Nutzt exakt den richtigen Architektur-Hebel: Asynchrone Verarbeitung spart rund die Hälfte der Kosten bei vollem Geschäftswert.',
            },
            {
              id: 'c',
              label:
                '„Wir wechseln sofort zu einem komplett anderen Anbieter, nur weil die aktuelle Live-Rechnung hoch ist.“',
              rationale:
                'Ein Anbieterwechsel ohne Architektur-Optimierung (Batch, Caching, Routing) verschiebt dasselbe Problem nur auf eine andere Rechnung.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 'g2-contextual-retrieval',
        title: 'Introducing Contextual Retrieval',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        relevance:
          'Belegt quantitativ, wie Prompt Caching wiederkehrende Dokumenten-Präfixe und Retrieval-Durchläufe drastisch vergünstigt.',
        keyTakeaway:
          'Prompt Caching und bessere Retrieval-Trefferquoten senken sowohl variable Token-Kosten als auch teure Fehler- und Nachprüf-Aufwände.',
      },
      {
        id: 'g2-ai-system-design',
        title: 'AI System Design Guide (Model Routing, Caching & Cost Trade-offs)',
        authorsOrOrg: 'Amit Shekhar (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md',
        relevance:
          'Systematische Übersicht über Skalierungs- und Kostentreiber produktiver KI-Architekturen inklusive Caching und Routing.',
        keyTakeaway:
          'Architekturentscheidungen wie Fast-vs.-Reasoning-Routing und Batching wirken oft stärker auf die Unit Cost als ein reiner Anbieterwechsel.',
      },
      {
        id: 'g2-gemini-openai-compat',
        title: 'OpenAI Compatibility & Batch API Guide (FinOps & Routing)',
        authorsOrOrg: 'Google AI for Developers',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/openai',
        relevance:
          'Demonstriert, wie standardisierte OpenAI-kompatible Schnittstellen schnelles Model-Routing, Batch-Inference (50 % Rabatt) und Kostenvergleiche ohne Lock-in ermöglichen.',
        keyTakeaway:
          'Standardisierte LLM-Gateways erlauben A/B-Tests zwischen günstigen und großen Modellen auf realen Unit-Economics-Metriken.',
      },
    ],
  },
  {
    moduleId: 'A2',
    architectureSummary:
      'Nicht jeder Prozess braucht einen autonomen Agenten: Solange alle Schritte vorab feststehen, ist ein fester Workflow günstiger, schneller und verlässlicher. Ein einzelner Agent (Single-Agent-Loop) lohnt sich erst, wenn der nächste Arbeitsschritt wirklich vom jeweiligen Zwischenergebnis abhängt. Damit so ein System im Dauerbetrieb weder unendlich schleift noch fremde Kundendaten vermischt, braucht es außerhalb des Sprachmodells ein strukturiertes Gedächtnis mit automatischer Bereinigung (Compaction & DSGVO-Löschfristen) sowie harte Stoppregeln für Schritte, Budget, Zeit und Wiederholungsfehler.',
    mustKnowTakeaways: [
      'Faustregel: So deterministisch wie möglich starten — echte Autonomie (Single-Agent-Loop) nur für offene Teilprobleme mit messbarem Mehrwert.',
      'Lange Chat-Verläufe werden durch Context Compaction auf kompakte Arbeitsstände verdichtet; sonst steigen Kosten und das Modell „vergisst“ wichtige Fakten aus der Mitte.',
      'Gedächtnis-Arten strikt trennen: Arbeitsgedächtnis (aktuelle Aufgabe), episodisch/semantisch (mandantengetrennt mit DSGVO-TTL) und prozedural (versionierte Arbeitsregeln).',
      'Ohne harte Stop-Rules außerhalb des Prompts (max_steps, Kosten-Limit, Timeout, Repeat-Error-Breaker) drohen Endlosschleifen bei API-Störungen.',
    ],
    devTranslations: [
      {
        devSays: 'Workflow vs. Single-Agent (Autonomie-Grenze)',
        plainMeaning:
          'Ein Workflow arbeitet eine feste Reihenfolge von Schritten ab; ein Single-Agent darf selbst entscheiden, welche Werkzeuge er in welcher Reihenfolge aufruft.',
        businessImpact:
          'Feste Workflows sind günstiger, planbarer und leichter prüfbar. Bezahlen Sie Autonomie nur dort, wo die Datenlage den Weg wirklich unvorhersehbar macht.',
      },
      {
        devSays: 'ReAct vs. Plan-Execute',
        plainMeaning:
          'ReAct denkt Schritt für Schritt (Nachdenken → Aktion → Ergebnis beobachten). Plan-Execute erstellt erst einen kurzen Gesamtplan und arbeitet diesen dann kontrolliert ab.',
        businessImpact:
          'ReAct ist flexibel bei unklarer Recherche, Plan-Execute wirkt bei mehrstufigen Geschäftsprozessen strukturierter und lässt sich vorab leichter gegen Richtlinien oder Menschen prüfen.',
      },
      {
        devSays: 'Agent Memory & Context Compaction',
        plainMeaning:
          'Trennung von temporärem Arbeitsstand (der regelmäßig zusammengefasst wird = Compaction) und dauerhaftem Speicher (Episodic = frühere Fälle, Semantic = Fachwissen, Procedural = Abläufe) — sauber nach Mandant und Löschfrist (TTL) getrennt.',
        businessImpact:
          'Verhindert zwei kostspielige Fehler: überteuerte, verwässerte Prompts („Lost in the Middle“) und DSGVO-Verstöße durch Vermischung von Kundenwissen oder fehlende Löschung.',
      },
      {
        devSays: 'Harte Stop-Rules (max_steps, Budget, Repeat-Error-Breaker)',
        plainMeaning:
          'Technische Sicherungen im Steuerungscode, die einen Agenten automatisch abbrechen, wenn er zu viele Schritte braucht, zu teuer wird oder zweimal in denselben Tool-Fehler läuft.',
        businessImpact:
          'Macht Kosten und Fehlverhalten nach oben deckelbar und übergibt saubere Teil-Ergebnisse kontrolliert an einen Menschen statt endlos Geld zu verbrennen.',
      },
    ],
    blueprint: {
      title: 'Single-Agent-Loop- & Memory-Policy',
      filename: 'agent-loop-memory-policy.json',
      format: 'json',
      subtitle:
        'Definiert Autonomie-Rahmen, harte Abbruchregeln und DSGVO-konforme Speicher-Isolierung außerhalb des Prompts.',
      code: `{
  "agentMode": "bounded-single-agent",
  "pattern": "plan-execute",
  "stopRules": {
    "maxSteps": 6,
    "maxCostEuro": 0.25,
    "timeoutSeconds": 45,
    "repeatErrorBreaker": 2
  },
  "memory": {
    "workingState": { "maxTokens": 12000, "compactionTriggerPct": 75 },
    "episodic": { "tenantIsolated": true, "ttlDays": 30 },
    "semantic": { "tenantIsolated": true, "sourceAclEnforced": true },
    "procedural": { "versioned": true, "requiresReview": true }
  },
  "onStop": "create_partial_draft_and_escalate_hitl"
}`,
      annotations: [
        {
          label: 'stopRules',
          explanation:
            'Vier unabhängige Sicherungen im Steuerungscode: nach 6 Schritten, 0,25 € Kosten, 45 Sekunden oder 2 identischen Tool-Fehlern stoppt der Lauf sofort.',
        },
        {
          label: 'memory.workingState',
          explanation:
            'Sobald der aktive Arbeitskontext zu 75 % gefüllt ist, wird er automatisch verdichtet (Compaction), damit Qualität hoch und Token-Kosten stabil bleiben.',
        },
        {
          label: 'episodic / semantic / procedural',
          explanation:
            'Verbindet Mandantentrennung, Rechteprüfung (ACL) und automatisches Ablaufdatum (30 Tage TTL) — keine unkontrollierten Erinnerungen über Kundengrenzen hinweg.',
        },
        {
          label: 'onStop',
          explanation:
            'Bei Abbruch verliert das Team keine Vorarbeit: Der Agent liefert einen gekennzeichneten Teil-Entwurf direkt an die zuständige Fachkraft.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Welcher Teil dieses Prozesses ist tatsächlich unvorhersehbar und braucht einen Agenten-Loop — und welcher Teil sollte günstiger als fester Workflow laufen?',
        goodAnswer:
          'Klare Begründung der Autonomie-Grenze: feste Vor- und Nachverarbeitung als deterministischer Workflow, Agent nur für den offenen Kern-Schritt.',
        redFlag:
          '„Wir machen heute alles direkt agentisch, klassische Workflows sind veraltet.“',
      },
      {
        question:
          'Wie genau trennt Ihr Langzeitgedächtnis verschiedene Kunden/Mandanten und welche automatische Löschfrist (TTL) greift für gespeicherte Interaktionen?',
        goodAnswer:
          'Explizites Mandanten-Feld und Zugriffsrechte auf Datenbank-Ebene, Trennung von Arbeitsstand vs. Wissen sowie definierte DSGVO-TTL und Bereinigungs-Jobs.',
        redFlag:
          '„Der Agent schreibt einfach alles Wichtige in eine gemeinsame Vektordatenbank, damit er immer schlauer wird.“',
      },
      {
        question:
          'Was passiert konkret, wenn die ERP-Schnittstelle ausfällt: wie viele Schritte, Sekunden und Euro verbraucht der Agent maximal, bevor er abbricht?',
        goodAnswer:
          'Konkrete Zahlen für max_steps, Kosten-Deckel, Timeout und Repeat-Error-Breaker sowie ein sauberer Eskalations-Entwurf an den Fachbereich.',
        redFlag:
          '„Der probiert es dann so lange weiter, bis die API wieder antwortet — meistens klappt es ja irgendwann.“',
      },
    ],
    dialogueCheck: {
      title: 'Architektur-Dialog: Autonomie, Memory & Stop-Rules',
      description:
        'Prüfen Sie kritisch, ob geplante Agenten wirklich kontrollierbar und wartbar sind.',
      scenarios: [
        {
          id: 'A2-DLG-1',
          speakerRole: 'AI-Architektin',
          statement:
            '„Jede Eingangsrechnung durchläuft immer exakt vier Schritte: Auslesen, Kostenstelle prüfen, Abgleich mit Bestellung, Buchungsvorschlag. Dafür bauen wir jetzt einen autonomen ReAct-Agenten.“',
          options: [
            {
              id: 'a',
              label:
                '„Wenn die vier Schritte feststehen, ist ein deterministischer Workflow schneller, günstiger und leichter prüfbar. Ein Agent lohnt sich erst für unklare Ausnahmefälle ohne Bestellung.“',
              rationale:
                'Trifft die Autonomie-Grenze präzise: feste Schritte deterministisch abbilden, Flexibilität nur bei echter Unschärfe dazuschalten.',
            },
            {
              id: 'b',
              label:
                '„Klingt modern — Hauptsache der Agent entscheidet immer frei, in welcher Reihenfolge er prüft.“',
              rationale:
                'Erhöht Varianz, Latenz und Audit-Aufwand ohne jeglichen fachlichen Mehrwert.',
            },
            {
              id: 'c',
              label:
                '„Auf keinen Fall KI für Rechnungen einsetzen, die sind immer viel zu kritisch.“',
              rationale:
                'Übersieht, dass strukturierte Workflow-Schritte mit Buchungsvorschlag und HITL sehr sichere, hohe Effizienz bieten.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'A2-DLG-2',
          speakerRole: 'Produktmanager',
          statement:
            '„Unser Kundenservice-Agent soll sich dauerhaft alles aus jedem Chat merken, damit er über Monate immer persönlicher antwortet — ein Ablaufdatum brauchen wir nicht.“',
          options: [
            {
              id: 'a',
              label:
                '„Gute Idee, je mehr Historie im Prompt mitläuft, desto besser werden die Antworten garantiert.“',
              rationale:
                'Führt sowohl zu steigenden Token-Kosten und Qualitätsverlusten als auch zu erheblichen DSGVO-Risiken.',
            },
            {
              id: 'b',
              label:
                '„Dann schalten wir Gedächtnis komplett ab, auch innerhalb einer laufenden Support-Sitzung.“',
              rationale:
                'Macht selbst einfache Rückfragen innerhalb eines Vorgangs unbrauchbar.',
            },
            {
              id: 'c',
              label:
                '„Lasst uns Working State mit Compaction für das aktuelle Ticket nutzen und Langzeit-Memory strikt mandantengetrennt mit klarer Zweckbindung und DSGVO-TTL aufsetzen.“',
              rationale:
                'Kombiniert gute Nutzererfahrung mit schlanken Kosten, Datenschutz und sauberer Datentrennung.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'A2-DLG-3',
          speakerRole: 'Entwickler (nach Testlauf)',
          statement:
            '„Im Nachtlauf hat ein Timeout der Paketverfolgung 180 Tool-Aufrufe in Serie erzeugt. Ich ergänze jetzt im Prompt, dass er es höchstens zweimal versuchen soll.“',
          options: [
            {
              id: 'a',
              label:
                '„Ja, eine freundlich formulierte Bitte im System-Prompt reicht für Produktionssicherheit völlig aus.“',
              rationale:
                'Ein Modell kann eigene Fehlversuche im Kontext falsch zählen oder ignorieren — technische Grenzen gehören niemals nur in den Prompt.',
            },
            {
              id: 'b',
              label:
                '„Bau bitte harte Stop-Rules außerhalb des Modells ein: max_steps, Kosten-Limit und einen Repeat-Error-Breaker, der nach zwei gleichen Fehlern kontrolliert eskaliert.“',
              rationale:
                'Sichert Budget und Verfügbarkeit deterministisch ab und erzeugt eine nachvollziehbare Übergabe an Mitarbeitende.',
            },
            {
              id: 'c',
              label:
                '„Wir schalten das Paketverfolgungs-Tool einfach für immer ab, damit kein Timeout mehr passieren kann.“',
              rationale:
                'Symptombekämpfung auf Kosten des gesamten Nutzens statt sauberer Fehlerbehandlung.',
            },
          ],
          bestOptionId: 'b',
        },
      ],
    },
    primarySources: [
      {
        id: 'a2-react-paper',
        title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
        authorsOrOrg: 'Shunyu Yao et al. (Princeton / Google)',
        year: '2022',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2210.03629',
        relevance:
          'Grundlagenpaper zum Wechselspiel aus Thought → Action (Tool-Call) → Observation innerhalb dynamischer Agentenschleifen.',
        keyTakeaway:
          'Die Verknüpfung von Schlussfolgern und Tool-Beobachtungen senkt Halluzinationen, erzeugt aber ohne Stop-Rules Risiko für Endlosschleifen.',
      },
      {
        id: 'a2-google-adk',
        title: 'Agent Development Kit (ADK) for Python',
        authorsOrOrg: 'Google',
        year: '2025',
        kind: 'repo',
        url: 'https://github.com/google/adk-python',
        relevance:
          'Zeigt strukturierte Trennung von Session-State, langlebigem Memory-Service, Tool-Ausführung und Loop-Begrenzung in modernen Agent-Frameworks.',
        keyTakeaway:
          'Kompakter, typisierter Session-State hält Kontextfenster schlank und verhindert das ungebremste Mitschleppen ganzer Chat-Verläufe.',
      },
      {
        id: 'a2-building-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Klare Entscheidungsleitlinie zwischen deterministischen Workflows und autonomen Loops inklusive Stop-Bedingungen.',
        keyTakeaway:
          'So einfach und deterministisch wie möglich starten — echte Agent-Loops nur dort einsetzen, wo Flexibilität messbaren Mehrwert bringt.',
      },
    ],
  },
  {
    moduleId: 'G1',
    architectureSummary:
      'Im DACH-Raum wird Regulierung dann zum Tempo-Vorteil, wenn sie als schlanke Architektur-Triage ab Tag 1 mitläuft statt Projekte kurz vor dem Go-Live zu stoppen. Jeder geplante Anwendungsfall wird gegen drei Kernachsen vorgeprüft: den gestaffelten EU AI Act (Risikoklasse, KI-Kompetenz, Transparenz), die DSGVO (insbesondere automatisierte Einzelentscheidungen, EU-Hosting und Zero Data Retention) sowie die Mitbestimmung des Betriebsrats nach § 87 Abs. 1 Nr. 6 BetrVG. Gleichzeitig entscheidet die Schutzklasse Ihrer Daten pragmatisch zwischen geschützter Cloud-API und lokal betriebenen Open-Weight-Modellen.',
    mustKnowTakeaways: [
      'EU AI Act Fristen (nach Digital Omnibus vom 27.07.2026): Verbote & Art. 4 seit Feb. 2025, GPAI seit Aug. 2025, Art.-50-Transparenz & Aufsicht seit Aug. 2026, verschärfte Deepfake-Verbote seit Dez. 2026 — Anhang-III-Hochrisiko (z. B. Recruiting, Kreditscoring) verschoben auf 02.12.2027 (Anhang I: 02.08.2028).',
      'DSGVO Art. 22 schränkt rein automatisierte Entscheidungen mit rechtlicher oder erheblicher Wirkung ein — sinnvoll konstruierte HITL-Entwürfe verhindern meist das Risiko.',
      'Zero Data Retention (ZDR) gehört vertraglich in jeden Enterprise-API-Vertrag: keine Speicherung für Training oder dauerhafte Anbieter-Logs.',
      'Eine einmal verhandelte Rahmen-Betriebsvereinbarung nach § 87 Abs. 1 Nr. 6 BetrVG (Ausschluss individueller Leistungs-/Verhaltenskontrolle) vermeidet Einzelblockaden bei jedem Use Case.',
    ],
    devTranslations: [
      {
        devSays: 'EU AI Act Fristen-Kaskade (Digital Omnibus 2026)',
        plainMeaning:
          'Gestaffeltes Inkrafttreten: Feb 2025 (Verbote & Art. 4 AI Literacy), Aug 2025 (GPAI), Aug 2026 (Art. 50 Transparenz & nationale Aufsicht), Dez 2026 (Deepfake-/CSAM-Verbote), Dez 2027 (Anhang-III-Hochrisiko wie Recruiting/Kreditscoring, per Digital Omnibus verschoben).',
        businessImpact:
          'Starten Sie Wave 1 bewusst im minimalen oder begrenzten Risiko (Art. 50 beachten!) und nutzen Sie das verlängerte Zeitfenster bis Dez. 2027 für saubere Hochrisiko-Governance.',
      },
      {
        devSays: 'DSGVO Art. 22 & Zero Data Retention (ZDR)',
        plainMeaning:
          'Art. 22 verbietet grundsätzlich rein maschinelle Entscheidungen mit gravierender Wirkung auf Personen (z. B. Auto-Absage). ZDR garantiert technisch und vertraglich, dass API-Daten nach der Antwort sofort verworfen werden.',
        businessImpact:
          'Ohne ZDR und Auftragsverarbeitungsvertrag (AVV) dürfen keine personenbezogenen Daten in externe APIs fließen — und durch „Mensch entscheidet auf Basis eines Entwurfs“ bleiben viele Prozesse rechtssicher.',
      },
      {
        devSays: '§ 87 Abs. 1 Nr. 6 BetrVG Rahmenvereinbarung',
        plainMeaning:
          'Mitbestimmungsrecht des Betriebsrats bei technischen Einrichtungen, die objektiv geeignet sind, Leistung oder Verhalten von Mitarbeitenden zu überwachen.',
        businessImpact:
          'Eine frühe Rahmen-GBV mit Verbot von Einzel-Tracking beschleunigt spätere Rollouts um Monate und senkt Akzeptanzhürden im Team.',
      },
      {
        devSays: 'Open-Weight vs. Cloud-API (Sovereign AI)',
        plainMeaning:
          'Cloud-APIs bieten Spitzenleistung auf Abruf bei externen Anbietern (mit EU-Residenz & ZDR); Open-Weight-Modelle lassen sich komplett im eigenen Rechenzentrum oder bei souveränen EU-Hostern betreiben.',
        businessImpact:
          'Kein Dogma nötig: Streng geheimes geistiges Eigentum gehört auf eigenes Open-Weight-Hosting, für 80 % der Alltagsfälle sind EU-Enterprise-Cloud-APIs mit ZDR günstiger und deutlich schneller wartbar.',
      },
    ],
    blueprint: {
      title: 'EU-AI-Act-, DSGVO- & BR-Compliance-Manifest',
      filename: 'eu-ai-act-compliance-manifest.json',
      format: 'json',
      subtitle:
        'Strukturierter Prüf-Steckbrief, den jeder Use Case vor dem Produktions-Start durchläuft (Legal, DSB, Betriebsrat).',
      code: `{
  "useCaseId": "UC-CRM-ASSISTANT-04",
  "euAiAct": {
    "riskClass": "limited",
    "art4AiLiteracyVerified": true,
    "art50TransparencyNoticeEnabled": true,
    "annexIiiHighRiskDeadline": "2027-12-02"
  },
  "gdpr": {
    "art22AutomatedDecision": false,
    "zeroDataRetention": true,
    "hostingRegion": "eu-central-1",
    "dpaSigned": true
  },
  "worksCouncil": {
    "betrvg87_1_6_triggered": false,
    "individualPerformanceTracking": false,
    "frameworkAgreementRef": "GBV-KI-2026-01"
  },
  "modelChannel": "enterprise-cloud-api-eu"
}`,
      annotations: [
        {
          label: 'euAiAct',
          explanation:
            'Dokumentiert die Risikoklasse, den Nachweis nach Art. 4 (KI-Kompetenz), die Kennzeichnung gegenüber Nutzenden und die Fristprüfung für Anhang III.',
        },
        {
          label: 'gdpr',
          explanation:
            'Bestätigt: keine rein automatisierte Entscheidung nach Art. 22, vertragliches Zero Data Retention, EU-Region und unterschriebene AVV (DPA).',
        },
        {
          label: 'worksCouncil',
          explanation:
            'Verknüpft den Anwendungsfall mit der Rahmen-Betriebsvereinbarung und schließt individuelle Leistungsmessung technisch aus.',
        },
        {
          label: 'modelChannel',
          explanation:
            'Wählt den freigegebenen Betriebskanal passend zur Datenklasse — hier EU-Enterprise-API statt Consumer-Webkonto oder teurem Eigenbetrieb.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Liegen für diesen Anbieter EU-Datenresidenz, ein unterzeichneter AVV sowie vertraglich und technisch aktiviertes Zero Data Retention (ZDR) vor?',
        goodAnswer:
          'Schriftlicher Enterprise-Vertrag mit ZDR-Klausel, EU-Endpunkt, Ausschluss von Modelltraining sowie dokumentierten Ausnahme-Prozessen für Sicherheitslogs.',
        redFlag:
          '„Wir nutzen erst mal den normalen Plus-/Team-Webaccount über die Kreditkarte — im Haken-Menü haben wir Training ausgeschaltet.“',
      },
      {
        question:
          'Fällt der Use Case unter Anhang III des EU AI Acts oder löst er eine automatisierte Entscheidung nach DSGVO Art. 22 aus — und wie dokumentieren wir die Befähigung nach Art. 4?',
        goodAnswer:
          'Saubere Einordnung der Risikoklasse, bewusste Entwurfs- statt Vollautomatisierungs-Architektur bei Personeneffekten sowie ein nachweisbares Training für das Pilotteam.',
        redFlag:
          '„Der AI Act gilt doch erst irgendwann für die IT-Anbieter, nicht für uns als Anwender.“',
      },
      {
        question:
          'Haben wir den Betriebsrat vor Pilotstart eingebunden und das Verbot individueller Leistungs- oder Verhaltenskontrolle über eine Rahmenvereinbarung abgesichert?',
        goodAnswer:
          'Frühe Einbindung über § 87 Abs. 1 Nr. 6 BetrVG mit aggregiertem Team-Reporting und klarer Abgrenzung von Produktivitäts-Nutzen vs. Einzelüberwachung.',
        redFlag:
          '„Wir rollen es lieber stillschweigend aus — wenn wir den Betriebsrat fragen, dauert es nur unnötig lange.“',
      },
    ],
    dialogueCheck: {
      title: 'Legal-, DSB- & BR-Dialog: Compliance durch Design',
      description:
        'Navigieren Sie sicher durch Einwände zu EU AI Act, Datenschutz, Betriebsrat und Souveränität.',
      scenarios: [
        {
          id: 'G1-DLG-1',
          speakerRole: 'Head of HR',
          statement:
            '„Lasst uns als ersten schnellen Erfolg eine KI starten, die eingehende Bewerbungen automatisch von 0 bis 100 bewertet und unter 60 Punkten sofort absagt.“',
          options: [
            {
              id: 'a',
              label:
                '„Top-Case, das spart sofort Zeit — wir schalten die Auto-Absage nächste Woche scharf.“',
              rationale:
                'Verkennt sowohl die Hochrisiko-Klassifizierung (Anhang III EU AI Act) als auch die engen Grenzen von DSGVO Art. 22 bei automatisierten Absagen.',
            },
            {
              id: 'b',
              label:
                '„Recruiting mit Auto-Absage ist Hochrisiko (Anhang III) und kritisch nach DSGVO Art. 22. Für Wave 1 starten wir risikoärmer — oder bauen es als reine Strukturierungshilfe, bei der immer ein Mensch entscheidet.“',
              rationale:
                'Schützt vor Rechts- und Reputationsrisiken, ohne die sinnvolle Entlastung der Personalabteilung komplett zu blockieren.',
            },
            {
              id: 'c',
              label:
                '„HR darf grundsätzlich gar keine KI-Unterstützung nutzen, auch nicht zum anonymisierten Zusammenfassen von Texten.“',
              rationale:
                'Zu pauschal: Entscheidend ist der Eingriff in Rechte und die menschliche Letztentscheidung.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'G1-DLG-2',
          speakerRole: 'IT-Sicherheitsbeauftragter',
          statement:
            '„Aus Gründen der digitalen Souveränität sollten wir sämtliche Chat- und Assistenz-Fälle auf selbst betriebenen Open-Weight-Modellen in unserem Kellerrechenzentrum laufen lassen.“',
          options: [
            {
              id: 'a',
              label:
                '„Stimmen wir differenziert ab: Für streng geheime Kernalgorithmen ja zu Open-Weight on-prem. Für 80 % der Büro- und Wissensfälle ist eine EU-Cloud-API mit ZDR und AVV deutlich schneller, günstiger und leichter zu warten.“',
              rationale:
                'Trifft die richtige Abwägung aus Datenschutz, Betriebskosten (GPU/Personal) und Modellqualität.',
            },
            {
              id: 'b',
              label:
                '„Unbedingt, eigene GPUs zu kaufen und zu warten kostet ja quasi nichts und bietet immer sofort Spitzenqualität.“',
              rationale:
                'Unterschätzt Hardware-, Energie-, Sicherheits- und Expertenkosten sowie den Wartungsaufwand von Open-Weight-Clustern massiv.',
            },
            {
              id: 'c',
              label:
                '„Souveränität ist egal — wir können auch für geheime Patentdaten beliebige US-Consumer-Tools nutzen.“',
              rationale:
                'Verletzt Schutzinteressen, DSGVO-Anforderungen und oft bestehende Kunden-Geheimhaltungsverträge.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'G1-DLG-3',
          speakerRole: 'Betriebsratsvorsitzende',
          statement:
            '„In dem neuen KI-Dashboard kann ich sehen, wie viele Prompts einzelne Teammitglieder absetzen. Das lehnen wir nach § 87 Abs. 1 Nr. 6 BetrVG komplett ab.“',
          options: [
            {
              id: 'a',
              label:
                '„Die Zahlen sind aber wichtig für die Bonusrunde — bitte lassen Sie uns wenigstens die Top-10-Nutzer pro Abteilung anzeigen.“',
              rationale:
                'Macht den Rollout sofort blockierbar und zerstört die psychologische Sicherheit im gesamten Unternehmen.',
            },
            {
              id: 'b',
              label:
                '„Wir ziehen das Projekt zurück und verbieten KI im Unternehmen, bis neue Gesetze kommen.“',
              rationale:
                'Treibt Mitarbeitende direkt in unkontrollierte Shadow AI auf privaten Geräten.',
            },
            {
              id: 'c',
              label:
                '„Guter Punkt — das schalten wir technisch ab. Wir verankern in einer Rahmenvereinbarung, dass ausschließlich team-aggregierte Kennzahlen (ab z. B. 10 Personen) ohne Individual-Tracking erhoben werden.“',
              rationale:
                'Löst den Mitbestimmungskonflikt konstruktiv durch Technik und klare GBV-Regeln.',
            },
          ],
          bestOptionId: 'c',
        },
      ],
    },
    primarySources: [
      {
        id: 'g1-eu-ai-act',
        title: 'Verordnung (EU) 2024/1689 — EU AI Act (Amtsblatt)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2024',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
        relevance:
          'Gesetzliche Primärquelle für verbotene Praktiken, AI-Literacy-Pflicht (Art. 4), Transparenzpflichten und Hochrisiko-Anforderungen nach Anhang III.',
        keyTakeaway:
          'Recruiting-, Leistungsbewertungs- und Kreditscoring-Systeme triggern Hochrisiko-Pflichten; Wave 1 sollte bewusst auf begrenztes/minimales Risiko zielen.',
      },
      {
        id: 'g1-gdpr',
        title: 'Verordnung (EU) 2016/679 — Datenschutz-Grundverordnung (DSGVO)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2016',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
        relevance:
          'Regelt Zweckbindung, Auftragsverarbeitung (AVV), Löschfristen und Schutz vor rein automatisierten Entscheidungen (Art. 22 DSGVO).',
        keyTakeaway:
          'Keine personenbezogenen Rohdaten in Consumer-Konten — Enterprise-Verträge brauchen AVV, EU-Hosting und vertragliches Zero Data Retention.',
      },
      {
        id: 'g1-eu-ai-office',
        title: 'EU AI Act — Implementation & Digital Omnibus Timeline (AI Office)',
        authorsOrOrg: 'Europäische Kommission (European AI Office)',
        year: '2026',
        kind: 'standard',
        url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
        relevance:
          'Offizieller Durchführungsfahrplan inkl. Digital Omnibus (in Kraft seit 27.07.2026): Art.-50-Transparenz & Aufsicht seit 02.08.2026, Anhang-III-Hochrisiko ab 02.12.2027.',
        keyTakeaway:
          'Die verschobene Anhang-III-Frist schafft Planungsraum — Transparenzpflichten (Art. 50) und Governance-Strukturen greifen jedoch bereits 2026.',
      },
      {
        id: 'g1-nist-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2023',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Internationaler Praxisstandard für strukturierte Governance-Prozesse entlang Govern, Map, Measure und Manage.',
        keyTakeaway:
          'Risikoklassifizierung vor Build-Start verbindet rechtliche Compliance mit technischer Nachvollziehbarkeit und wiederkehrendem Monitoring.',
      },
    ],
  },
  {
    moduleId: 'A3',
    architectureSummary:
      'In Marketing-Folien klingen „frei diskutierende Agenten-Schwärme“ beeindruckend — in der Praxis scheitern sie jedoch oft an Fehlerfortpflanzung, explodierenden Token-Kosten und vermülltem Kontext. Professionelle Teams kombinieren stattdessen genau fünf bewährte, klar verdrahtete Orchestrierungsmuster und übergeben zwischen Rollen nur noch kompakte, fest formatierte Datenpakete (Handoff-Kontrakte) statt langer Chat-Verläufe. Wenn getrennte Agenten über Abteilungs- oder Anbietergrenzen hinweg Aufgaben delegieren, standardisiert das A2A-Protokoll (Agent2Agent) diese Übergabe ergänzend zum Werkzeug-Standard MCP.',
    mustKnowTakeaways: [
      'Fehler-Mathematik (p^n): Bei 90 % Zuverlässigkeit pro Schritt sinkt die Gesamtquote über 10 verkettete Agenten-Schritte auf 0,90^10 ≈ 35 % — weniger Schritte gewinnen fast immer.',
      'Die 5 bewährten Muster (Chaining, Routing, Parallelization, Orchestrator-Worker, Evaluator-Optimizer) decken den Großteil aller Unternehmensfälle stabiler ab als freie „Swarms“.',
      'Klare Rollen-Trennung der Standards: MCP verbindet Agent ↔ Werkzeug/Daten, A2A verbindet Agent ↔ Agent (inkl. digitaler Visitenkarte „Agent Card“).',
      'Messen Sie Zuverlässigkeit über pass^k (klappt der Vorgang in allen k Wiederholungen?) statt nur pass@k (hat es wenigstens einmal in der Demo geklappt?).',
    ],
    devTranslations: [
      {
        devSays: 'Die 5 bewährten Patterns vs. „Agent Swarms“',
        plainMeaning:
          'Fest geplante Abläufe (Kette, Weiche/Routing, Parallelprüfung, Koordinator mit Zuarbeitern, begrenzter Prüfer-Verbesserer-Kreis) statt offener Gruppendiskussionen zwischen vielen Bots.',
        businessImpact:
          'Freie Schwärme scheitern in Produktion an p^n-Fehlerraten, Kontext-Vermüllung und unberechenbaren Kosten. Bewährte Patterns liefern reproduzierbare Qualität mit gedeckelten Runden.',
      },
      {
        devSays: 'MCP vs. A2A (inkl. Agent Card)',
        plainMeaning:
          'MCP ist der Stecker zu Daten und Tools (z. B. CRM lesen). A2A (Agent2Agent) erlaubt zwei unabhängigen Agenten, sich Aufgaben zu delegieren — über eine „Agent Card“, die Fähigkeiten und Schnittstellen beschreibt.',
        businessImpact:
          'Sie vermeiden ein riesiges Alleskönner-Monster: Abteilungen oder Anbieter betreiben spezialisierte Agenten, die sauber über offene Verträge zusammenarbeiten.',
      },
      {
        devSays: 'Handoff-Kontrakt statt Chat-Historie',
        plainMeaning:
          'Zwischen zwei Arbeitsschritten wird kein ellenlanger Gesprächsverlauf weitergegeben, sondern ein schlankes, fest strukturiertes Formular (JSON mit z. B. Risiko-Ampel, Fundstelle, Beleg).',
        businessImpact:
          'Hält Kosten und Halluzinationen niedrig und verhindert, dass Nebendiskussionen eines Vor-Agenten den nächsten Schritt vergiften („Context Pollution“).',
      },
      {
        devSays: 'pass^k vs. pass@k',
        plainMeaning:
          'pass@k misst, ob ein Agent von k Versuchen wenigstens einen trifft (Demo-Erfolg). pass^k misst, ob er alle k Versuche in Folge fehlerfrei besteht (Produktions-Verlässlichkeit).',
        businessImpact:
          'Im Kundenkontakt oder Einkauf reicht „klappt manchmal“ nicht: Verlangen Sie in Reviews immer pass^k-Werte (z. B. k=5), bevor ein Workflow freigegeben wird.',
      },
    ],
    blueprint: {
      title: 'A2A-Handoff-Kontrakt & Zuverlässigkeits-Gate',
      filename: 'a2a-handoff-envelope.json',
      format: 'json',
      subtitle:
        'Strukturierte Übergabe zwischen zwei getrennten Fach-Agenten ohne ungekürzte Chat-Historie.',
      code: `{
  "protocol": "a2a/1.0",
  "pattern": "orchestrator-worker-parallel",
  "taskId": "CONTRACT-CHECK-8841",
  "fromAgent": "intake-router-agent",
  "toAgent": "legal-clause-reviewer",
  "agentCardUrl": "https://agents.internal/.well-known/agent-card.json",
  "handoffContract": {
    "schemaVersion": "2.1",
    "includeFullChatHistory": false,
    "payload": { "contractType": "SaaS", "clauseRef": "Haftung_S4", "riskFlag": "red" }
  },
  "reliabilityGate": {
    "maxEvaluatorRounds": 2,
    "metric": "pass^k",
    "targetK5MinScore": 0.90
  }
}`,
      annotations: [
        {
          label: 'pattern',
          explanation:
            'Kombiniert bewährte Grundmuster (Koordinator + parallele Fachprüfungen) statt eines ungesteuerten Multi-Agent-Chats.',
        },
        {
          label: 'agentCardUrl',
          explanation:
            'Digitale Visitenkarte des Ziel-Agenten im A2A-Standard: legt fest, welche Aufgaben er annimmt und wie er authentifiziert wird.',
        },
        {
          label: 'handoffContract',
          explanation:
            'Deaktiviert das Mitschleppen ganzer Chat-Verläufe und übergibt nur noch geprüfte Pflichtfelder — schützt vor Kontext-Vermüllung.',
        },
        {
          label: 'reliabilityGate (pass^k)',
          explanation:
            'Deckelt Nachbesserungsrunden auf 2 und verlangt echte Wiederholstabilität (mind. 90 % bestehen alle 5 Durchläufe am Stück).',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Welches der fünf bewährten Patterns setzen wir hier genau ein — und warum reichen nicht weniger Schritte, wenn wir an die Fehlerfortpflanzung (p^n) denken?',
        goodAnswer:
          'Präzise Benennung (z. B. Routing + parallele Checks + max. 2 Evaluator-Runden) und Beleg, dass mehrstufige Autonomie im Eval tatsächlich besser abschneidet als ein einzelner Schritt.',
        redFlag:
          '„Wir lassen fünf verschiedene Agenten-Personas einfach frei miteinander diskutieren, bis sie sich einig sind.“',
      },
      {
        question:
          'Was exakt wird beim Handoff von Agent A zu Agent B übergeben: ein schlankes Pflichtfeld-Schema oder der komplette bisherige Chat-Verlauf?',
        goodAnswer:
          'Ein versionierter, kompakter Handoff-Kontrakt mit Quellenangabe und Status — klare Grenzen für jede Rolle und bei Abteilungs-/Vendor-Grenzen über A2A/Agent Card.',
        redFlag:
          '„Wir hängen einfach das gesamte Transkript plus alle gelesenen PDFs an den nächsten Agenten dran, der sucht sich schon das Richtige raus.“',
      },
      {
        question:
          'Wie stabil ist der Ablauf bei wiederholter Ausführung — kennen wir unseren pass^k-Wert (z. B. 5 von 5 identisch korrekt) oder nur eine geglückte Demo?',
        goodAnswer:
          'Automatisierte Testsuite mit mehreren Wiederholungen pro Fall (pass^k) und konkretem Schwellenwert vor dem Go-Live.',
        redFlag:
          '„Bei unserer Live-Vorführung letzte Woche lief der Agent zweimal fast perfekt durch.“',
      },
    ],
    dialogueCheck: {
      title: 'Vendor- & Architekten-Dialog: Multi-Agenten vs. Patterns',
      description:
        'Enttarnen Sie unnötige Komplexität und verlangen Sie echte Produktionsstabilität.',
      scenarios: [
        {
          id: 'A3-DLG-1',
          speakerRole: 'Innovations-Beratung',
          statement:
            '„Für Ihre Vertragsprüfung schlagen wir einen autonomen Schwarm aus zwölf KI-Agenten vor — Einkäufer, Jurist, Skeptiker, Schlichter — die so lange debattieren, bis Konsens entsteht.“',
          options: [
            {
              id: 'a',
              label:
                '„Toll, zwölf Meinungen sind sicher zwölfmal gründlicher als ein einfacher Prozess.“',
              rationale:
                'Multipliziert Kosten, Latenz und Fehlerrate — bei 12 Schritten kippt die Gesamtzuverlässigkeit (p^n) drastisch.',
            },
            {
              id: 'b',
              label:
                '„Das ist zu komplex. Ein einzelner Prompt ohne jede Struktur muss auch für Großverträge reichen.“',
              rationale:
                'Übersieht, dass gezielte Parallelprüfung (z. B. Recht, DSGVO, Finanzen) mit festem Handoff echte Vorteile bietet.',
            },
            {
              id: 'c',
              label:
                '„Starten wir mit einem klaren Pattern: Router → 3 parallele Fachchecks → kompakter Handoff → max. 2 Evaluator-Runden. Mehr Agenten nur, wenn der Vergleichstest im Eval es beweist.“',
              rationale:
                'Nutzt die bewährten Muster statt Hype-Vokabeln und hält Kosten, Zeit und Stabilität im Griff.',
            },
          ],
          bestOptionId: 'c',
        },
        {
          id: 'A3-DLG-2',
          speakerRole: 'Enterprise-Architekt',
          statement:
            '„Wenn unser interner Einkaufs-Agent den SaaS-Agenten unseres Logistik-Partners beauftragen soll, nutzen wir dafür doch einfach auch MCP, oder?“',
          options: [
            {
              id: 'a',
              label:
                '„Nein, Partner-Systeme dürfen grundsätzlich niemals automatisiert mit unseren Agenten kommunizieren.“',
              rationale:
                'Blockiert wertvolle unternehmensübergreifende Prozesse trotz standardisierter Protokolle.',
            },
            {
              id: 'b',
              label:
                '„Gute Frage zur Trennung: MCP bindet Werkzeuge und Datenquellen an. Für das Delegieren von Aufgaben zwischen eigenständigen Agenten — mit Agent Card und Status-Lebenszyklus — ist A2A der passende Standard.“',
              rationale:
                'Differenziert beide Protokolle sauber und verhindert Zweckentfremdung von Tool-Adaptern.',
            },
            {
              id: 'c',
              label:
                '„Egal welches Protokoll, wir schicken uns einfach E-Mails hin und her, die der jeweils andere Agent ausliest.“',
              rationale:
                'Unstrukturiert, schwer abzusichern (Prompt Injection!) und ohne verlässliche Handoff-Kontrakte.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'A3-DLG-3',
          speakerRole: 'QA-Lead',
          statement:
            '„Im Benchmark erreicht unser neuer Multi-Agent 92 % pass@5 — wir können doch morgen live gehen!“',
          options: [
            {
              id: 'a',
              label:
                '„Vorsicht: pass@5 heißt nur, dass es in 1 von 5 Versuchen geklappt hat. Für den Kundenbetrieb brauchen wir pass^5 — wie oft sind alle fünf Durchläufe in Folge fehlerfrei?“',
              rationale:
                'Bewahrt das Team davor, einen unzuverlässigen Zufallstreffer-Prozess auf echte Kunden loszulassen.',
            },
            {
              id: 'b',
              label:
                '„92 % klingt hervorragend, dann streichen wir auch gleich die menschliche Stichprobe.“',
              rationale:
                'Fataler Trugschluss zwischen pass@k (Best-of-k) und stabiler Alltagsqualität.',
            },
            {
              id: 'c',
              label:
                '„92 % ist viel zu niedrig, wir dürfen erst ab genau 100 % pass@100 überhaupt einen Piloten starten.“',
              rationale:
                'Unrealistisch perfektionistisch — entscheidend ist das Risikoprofil mit HITL und belastbarem pass^k-Schwellenwert.',
            },
          ],
          bestOptionId: 'a',
        },
      ],
    },
    primarySources: [
      {
        id: 'a3-building-effective-agents',
        title: 'Building Effective Agents (5 Workflow- & Orchestrierungs-Patterns)',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Definiert die fünf kanonischen Muster Chaining, Routing, Parallelization, Orchestrator-Worker und Evaluator-Optimizer.',
        keyTakeaway:
          'Kombinierte, schlanke Workflows schlagen unstrukturierte Multi-Agent-Debatten fast immer bei Latenz, Kosten und Fehlerquote.',
      },
      {
        id: 'a3-a2a-repo',
        title: 'Agent2Agent (A2A) Protocol Specification v1.0.1 & Reference',
        authorsOrOrg: 'A2A Project (Agentic AI Foundation / Linux Foundation)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/a2aproject/a2a',
        relevance:
          'Standardisiert Interoperabilität, Agent Cards (/.well-known/agent-card.json), Task-Lebenszyklen und strukturierte Handoffs zwischen unabhängigen Agenten über Team- und Vendor-Grenzen hinweg.',
        keyTakeaway:
          'MCP verbindet Agent ↔ Tool/Daten, A2A verbindet Agent ↔ Agent über klar typisierte Aufgaben- und Artefakt-Übergaben.',
      },
      {
        id: 'a3-google-adk',
        title: 'Agent Development Kit (ADK 2.0) for Python — Workflow & Multi-Agent Runtime',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/google/adk-python',
        relevance:
          'Praxisreferenz (ADK 2.0) für graphbasierte Workflow-Runtimes, Task-API und explizite Multi-Agent-Handoff-Zustände.',
        keyTakeaway:
          'Orchestrierungs-Topologie gehört als deterministischer Graph/Code modelliert, nicht als offener Chat zwischen Bots.',
      },
    ],
  },
  {
    moduleId: 'A4',
    architectureSummary:
      'Gegen gezielte Manipulationen wie versteckte Befehle in fremden E-Mails oder PDFs (indirekte Prompt Injection) reicht niemals ein freundliches Verbot im System-Prompt. Sichere Unternehmensarchitektur setzt auf gestaffelte Verteidigung (Defense-in-Depth): Fremddaten werden in einem abgetrennten Bereich gelesen (Quarantäne-/Dual-LLM-Prinzip nach CaMeL), damit sie niemals die eigentliche Steuerung oder sensible Werkzeug-Parameter kapern können. Ergänzt wird dies durch eng begrenzte Maschinen-Identitäten (NHI), die OWASP Top 10 für LLM & Agentic Applications 2026 (ASI01–ASI10), OpenTelemetry GenAI/MCP-Tracing (Status: Development) sowie automatische Schutzschalter (Circuit Breaker), die im Ernstfall kontrolliert auf manuellen Betrieb umschalten.',
    mustKnowTakeaways: [
      'Das „tödliche Dreieck“ vermeiden: Verknüpfen Sie niemals gleichzeitig (1) Zugriff auf private Daten, (2) Lesen untrusted Fremdinhalte und (3) nach außen wirkende Schreibrechte ohne harte Trennung.',
      'OWASP LLM Top 10 2026 (LLM01 Prompt Injection, LLM03 Excessive Agency, LLM06 Unbounded Consumption) und OWASP Agentic Top 10 2026 (ASI01 Goal Hijack bis ASI10 Rogue Agents) bilden die verbindliche Prüfliste fürs CISO-Review.',
      'Strukturelle Sicherheit (CaMeL / Dual-LLM) schlägt reine Textfilter: Ein isoliertes Lese-Modell darf Fremddaten nur extrahieren, niemals eigene Werkzeuge aufrufen.',
      'Ohne OpenTelemetry-Tracing (mit maskierten Personendaten und P95-Latenz-Alarmen — 95 % der Anfragen sind schneller als dieser Wert) sind Sicherheitsvorfälle, Fehlverhalten und Budget-Spitzen im Live-Betrieb faktisch Blindflug.',
    ],
    devTranslations: [
      {
        devSays: 'OWASP LLM & Agentic Top 10 (2026) & Indirekte Prompt Injection',
        plainMeaning:
          'Die globalen Risiko-Kataloge (LLM01–10 + Agentic ASI01–10). Indirekte Prompt Injection bedeutet: Ein Angreifer versteckt Anweisungen in einer scheinbar harmlosen E-Mail, Website oder PDF-Rechnung, die Ihr Agent liest.',
        businessImpact:
          'Verwandelt normale Geschäftspost in einen Fernsteuerungs-Angriff (z. B. Goal Hijack ASI01, Tool-Missbrauch ASI02 oder unautorisierte Erstattung), wenn der Agent zu weitreichende Rechte hat.',
      },
      {
        devSays: 'Dual-LLM- / Quarantäne-Architektur (CaMeL)',
        plainMeaning:
          'Ein „privilegierter“ Agent plant die erlaubten Schritte, während ein abgeschottetes „Quarantäne-Modell“ ohne jegliche Werkzeug-Rechte nur die fremden Texte liest und sichere Fakten zurückliefert.',
        businessImpact:
          'Schützt zuverlässig durch Bauweise statt Hoffnung: Selbst wenn ein PDF manipulierte Befehle enthält, fehlt dem lesenden Teil die technische Macht, sie auszuführen.',
      },
      {
        devSays: 'Non-Human Identities (NHI) & Least Privilege',
        plainMeaning:
          'Jeder Agent bekommt exakt nur die kleinstmöglichen Rechte für seinen Auftrag — inkl. fester Betrags-Obergrenzen, gesperrter Löschfunktionen und kurzem Token-Ablauf.',
        businessImpact:
          'Begrenzt den maximal möglichen Schaden („Blast Radius“), falls doch einmal eine Schutzschicht versagt — zentraler Baustein für jede CISO-Freigabe.',
      },
      {
        devSays: 'OpenTelemetry GenAI/MCP-Tracing (Development), P95 & Circuit Breaker',
        plainMeaning:
          'Einheitliches Flugschreiber-Format (`gen_ai.*` / `mcp.*`, aktuell im OpenTelemetry-Status „Development“) für jeden Prompt-, Tool- und Kosten-Schritt samt P95-Latenz (95 % aller Läufe sind schneller) plus automatischem Not-Aus-Schalter.',
        businessImpact:
          'Liefert Prüf- und Nachweisfähigkeit im Störfall und verhindert, dass ein Provider-Ausfall oder Angriff Ihren Betrieb oder das Tagesbudget lahmlegt.',
      },
    ],
    blueprint: {
      title: 'Defense-in-Depth-, Tracing- & Circuit-Breaker-Policy',
      filename: 'defense-in-depth-otel-policy.json',
      format: 'json',
      subtitle:
        'Verankert Quarantäne-Architektur, Rechte-Deckel, PII-freies Tracing und Not-Aus-Schalter verbindlich.',
      code: `{
  "architecture": "dual-llm-quarantine-camel",
  "untrustedInputs": ["external_emails", "uploaded_pdfs", "web_pages"],
  "identityAndAccess": {
    "principalType": "non-human-identity",
    "leastPrivilege": true,
    "blockedTools": ["delete_logs", "raw_sql"],
    "maxRefundAutoEuro": 50
  },
  "observability": {
    "standard": "opentelemetry-genai-mcp",
    "attributes": ["gen_ai.provider.name", "gen_ai.tool.name", "mcp.method.name"],
    "maskPiiInTraces": true
  },
  "circuitBreaker": {
    "openAfterConsecutiveFailures": 5,
    "dailyBudgetCapEuro": 150,
    "fallbackMode": "manual_queue_degraded"
  }
}`,
      annotations: [
        {
          label: 'architecture / untrustedInputs',
          explanation:
            'Markiert alle externen Eingänge ausdrücklich als nicht vertrauenswürdig und leitet sie durch die isolierte Quarantäne-Schicht (CaMeL).',
        },
        {
          label: 'identityAndAccess',
          explanation:
            'Begrenzt den Aktionsradius hart außerhalb des Prompts: keine Lösch-Tools, kein freies SQL und automatische Erstattungen maximal bis 50 €.',
        },
        {
          label: 'observability',
          explanation:
            'Standardisiertes Monitoring über alle Anbieter hinweg, damit Fehler, Angriffe und Kosten sofort sichtbar sind — ohne echte Kundendaten ins Log zu schreiben.',
        },
        {
          label: 'circuitBreaker',
          explanation:
            'Nach 5 Fehlern in Folge oder Erreichen von 150 € Tagesbudget schaltet das System automatisch auf den sicheren manuellen Rückfallkanal um.',
        },
      ],
    },
    meetingQuestions: [
      {
        question:
          'Wo liest unser Agent fremde Inhalte (E-Mails, PDFs, Webseiten) — und wie verhindern wir baulich, dass versteckte Anweisungen darin privilegierte Tool-Aufrufe auslösen?',
        goodAnswer:
          'Trennung von Kontroll- und Datenfluss (Dual-/Quarantäne-Prinzip bzw. CaMeL), keine Schreib-Tools ohne Policy-Gate und HITL bei externen Aktionen.',
        redFlag:
          '„Wir haben einen kleinen Prompt-Guardrail vorgeschaltet, der erkennt die meisten bösen Wörter zuverlässig — das reicht.“',
      },
      {
        question:
          'Nach welchem Standard protokollieren wir Modell- und MCP-Aufrufe, und wie stellen wir sicher, dass keine personenbezogenen Klardaten in den Traces landen?',
        goodAnswer:
          'Vendor-neutrales OpenTelemetry-Tracing (`gen_ai.*` / `mcp.*`) mit automatischer PII-Redaktion vor dem Speichern sowie klaren Alarm-Schwellen.',
        redFlag:
          '„Wir loggen zur Sicherheit jeden gesamten Prompt samt Kunden-E-Mail unverschlüsselt als Textdatei — sonst kann man ja nicht debuggen.“',
      },
      {
        question:
          'Welcher konkrete Circuit Breaker greift bei Ausfällen oder Budget-Spitzen — und wie arbeitet das Fachteam im Degraded Mode weiter?',
        goodAnswer:
          'Klare Auslöseschwellen für Fehler und Tagesbudget sowie ein getesteter manueller Rückfall-Prozess, damit kein Auftrag liegen bleibt.',
        redFlag:
          '„Wenn die KI-API ausfällt, steht der Service einfach kurz still, bis der Anbieter wieder online ist.“',
      },
    ],
    dialogueCheck: {
      title: 'CISO- & Betriebs-Dialog: Defense-in-Depth',
      description:
        'Beurteilen Sie Sicherheitszusagen nüchtern entlang echter Architektur-Schichten.',
      scenarios: [
        {
          id: 'A4-DLG-1',
          speakerRole: 'Vendor-Sales-Team',
          statement:
            '„Unser Agent liest Ihre E-Mails, darf im CRM Kundendaten nachsehen und direkt Antwort-Mails mit Gutschriften versenden. Gegen Prompt Injection haben wir ein eigenes Wortfilter-Modell — 100 % sicher!“',
          options: [
            {
              id: 'a',
              label:
                '„Das vereint das ‚tödliche Dreieck‘ (Fremdinput + interne Daten + externe Aktion) — und ein Wortfilter bietet keine 100-%-Garantie. Wir brauchen eine Quarantäne-Trennung, enge Betrags-Limits und HITL vor dem Versand.“',
              rationale:
                'Erkennt die Kernursache sofort und fordert echte Defense-in-Depth-Schranken außerhalb von Textfiltern.',
            },
            {
              id: 'b',
              label:
                '„Wenn 100 % sicher im Vertrag steht, können wir den Agenten unbegrenzt für alle Kundenkonten freischalten.“',
              rationale:
                'Kein KI-Klassifikator garantiert 100 % Abwehr gegen indirekte Prompt Injection — vertragliche Floskeln ersetzen keine Technik.',
            },
            {
              id: 'c',
              label:
                '„Gut, dann blockieren wir vorsorglich einfach sämtliche E-Mails von externen Absendern im Unternehmen.“',
              rationale:
                'Unrealistisch und geschäftsschädigend statt kontrollierter Architektur.',
            },
          ],
          bestOptionId: 'a',
        },
        {
          id: 'A4-DLG-2',
          speakerRole: 'DevOps-Ingenieur',
          statement:
            '„Für die Fehlersuche speichern wir seit gestern alle Prompts inklusive kompletter PDF-Verträge und E-Mail-Adressen im Klartext in unserem Monitoring-Tool.“',
          options: [
            {
              id: 'a',
              label:
                '„Sehr hilfreich, dann sehen wir immer sofort, welcher Kunde geschrieben hat.“',
              rationale:
                'Schafft ein massives DSGVO- und Datenabfluss-Risiko im Monitoring-System.',
            },
            {
              id: 'b',
              label:
                '„Bitte sofort PII-Redaktion vor dem Tracing aktivieren und standardisierte OpenTelemetry-Attribute loggen — Metadaten, Latenzen und Token-Kosten reichen im Normalbetrieb völlig.“',
              rationale:
                'Verbindet volle Observability mit Datenschutz und OWASP-Schutz vor Sensitive Information Disclosure.',
            },
            {
              id: 'c',
              label:
                '„Dann schalten wir ab sofort jedes Logging und Monitoring ersatzlos ab.“',
              rationale:
                'Macht Kosten-Alerts, Fehlersuche und Sicherheits-Audits unmöglich.',
            },
          ],
          bestOptionId: 'b',
        },
        {
          id: 'A4-DLG-3',
          speakerRole: 'Leiter Kundenservice',
          statement:
            '„Wozu brauchen wir überhaupt einen Circuit Breaker und einen manuellen Rückfallmodus? Das kostet doch nur extra Entwicklungszeit.“',
          options: [
            {
              id: 'a',
              label:
                '„Stimmt, moderne Cloud-APIs fallen nie aus und Tagesbudgets werden nie gerissen.“',
              rationale:
                'Ignoriert reale Provider-Störungen, Rate Limits und Kosten-Spikes durch Schleifen oder Angriffe.',
            },
            {
              id: 'b',
              label:
                '„Weil wir gar keine KI im Kundenservice brauchen, solange ein Ausfall möglich ist.“',
              rationale:
                'Reine Risikovermeidung statt professionellem Resilienz-Design.',
            },
            {
              id: 'c',
              label:
                '„Wie eine Sicherung im Stromkasten: Schlägt der Provider fehl oder explodieren die Kosten, leitet der Circuit Breaker sauber in Ihre normale Warteschlange um — statt Kunden im Dunkeln stehen zu lassen.“',
              rationale:
                'Erklärt Resilienz und Kostenkontrolle sofort nachvollziehbar aus Business-Sicht.',
            },
          ],
          bestOptionId: 'c',
        },
      ],
    },
    primarySources: [
      {
        id: 'a4-owasp-llm',
        title: 'OWASP Top 10 for LLM Applications 2026',
        authorsOrOrg: 'OWASP GenAI Security Project',
        year: '2026',
        kind: 'standard',
        url: 'https://genai.owasp.org/top-10-for-llm-applications-2026/',
        relevance:
          'Aktueller Risiko-Standard (Aug. 2026, neu nummeriert: LLM01 Prompt Injection, LLM02 Sensitive Info Disclosure, LLM03 Excessive Agency, LLM06 Unbounded Consumption).',
        keyTakeaway:
          'Exzessive Agenten-Rechte (LLM03:2026) verwandeln erfolgreiche Prompt Injections in reale Geschäftsschäden — begrenze deshalb immer den Aktionsradius.',
      },
      {
        id: 'a4-owasp-agentic',
        title: 'OWASP Top 10 for Agentic Applications 2026 (ASI01–ASI10)',
        authorsOrOrg: 'OWASP GenAI Security Project',
        year: '2026',
        kind: 'standard',
        url: 'https://genai.owasp.org/top-10-for-agentic-applications-2026/',
        relevance:
          'Spezifischer Risiko-Katalog für autonome Agenten (ASI01 Goal Hijack, ASI02 Tool Misuse, ASI03 Identity Abuse, ASI06 Memory Poisoning, ASI08 Cascading Failures, ASI10 Rogue Agents).',
        keyTakeaway:
          'Agentische Systeme brauchen eigene Schutzschichten gegen Ziel-Hijacking, Tool-Missbrauch und Gedächtnis-Vergiftung.',
      },
      {
        id: 'a4-otel-genai',
        title: 'OpenTelemetry Semantic Conventions for GenAI & MCP (Development)',
        authorsOrOrg: 'OpenTelemetry',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/open-telemetry/semantic-conventions-genai',
        relevance:
          'Neues kanonisches OpenTelemetry-Repository für LLM-/MCP-Spans, Token-Metriken, Latenz und Fehler-Tracing (Status: Development).',
        keyTakeaway:
          'Einheitliche `gen_ai.*`-Traces (mit maskierten PII) ermöglichen schnelle Fehleranalyse, Kostenüberwachung und Alerts im Störfall.',
      },
      {
        id: 'a4-camel-paper',
        title: 'Defeating Prompt Injections by Design (CaMeL)',
        authorsOrOrg: 'Edoardo Debenedetti et al. (Google DeepMind / ETH Zürich)',
        year: '2025',
        kind: 'paper',
        url: 'https://arxiv.org/html/2503.18813v2',
        relevance:
          'Beweist, wie die strikte Trennung von Kontroll- und Datenfluss (Privileged vs. Quarantined LLM + Capability-Policies) Injektionen strukturell eindämmt.',
        keyTakeaway:
          'Nicht vertrauenswürdige Dokumente dürfen niemals den Programmfluss oder privilegierte Tool-Parameter bestimmen.',
      },
      {
        id: 'a4-design-patterns',
        title: 'Design Patterns for Securing LLM Agents against Prompt Injections',
        authorsOrOrg: 'Luca Beurer-Kellner et al.',
        year: '2025',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2506.08837',
        relevance:
          'Katalogisiert praxiserprobte Architektur-Muster samt Trade-offs zwischen Nutzen und Sicherheit.',
        keyTakeaway:
          'Deterministische Policy-Gates und Action-Selector-Muster schützen zuverlässiger als reine Text-Klassifikatoren allein.',
      },
    ],
  },
];
