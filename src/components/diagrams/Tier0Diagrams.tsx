export function DiagramB1() {
  return (
    <svg
      viewBox="0 0 760 285"
      role="img"
      aria-label="KI-Landkarte: Klassischer Code vs. Klassisches ML vs. LLM/GenAI und das Hybrid-Sandwich"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-b1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Top row: 3 disciplines */}
      <rect x="16" y="14" width="228" height="122" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <rect x="28" y="24" width="124" height="20" rx="10" fill="var(--status-mastered-soft)" />
      <text x="90" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">DETERMINISTISCH</text>
      <text x="30" y="64" fontSize="13.5" fontWeight="700" fill="var(--text-primary)">1. Klassischer Code</text>
      <text x="30" y="83" fontSize="11" fill="var(--text-secondary)">Feste Wenn-Dann-Regeln</text>
      <text x="30" y="100" fontSize="11" fill="var(--text-secondary)">MwSt., Pflichtfelder, Limits</text>
      <text x="30" y="122" fontSize="10.5" fontWeight="600" fill="var(--status-mastered)">100 % reproduzierbar · 0 Cent</text>

      <rect x="266" y="14" width="228" height="122" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <rect x="278" y="24" width="132" height="20" rx="10" fill="var(--status-review-soft)" />
      <text x="344" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-review)">PREDICTIVE AI</text>
      <text x="280" y="64" fontSize="13.5" fontWeight="700" fill="var(--text-primary)">2. Klassisches ML</text>
      <text x="280" y="83" fontSize="11" fill="var(--text-secondary)">Tabellen-Muster &amp; Zahlen</text>
      <text x="280" y="100" fontSize="11" fill="var(--text-secondary)">Absatzprognose, Churn, Betrug</text>
      <text x="280" y="122" fontSize="10.5" fontWeight="600" fill="var(--status-review)">Günstig, schnell &amp; erklärbar</text>

      <rect x="516" y="14" width="228" height="122" rx="12" fill="var(--bg-canvas)" stroke="var(--accent)" strokeWidth="1.5" />
      <rect x="528" y="24" width="142" height="20" rx="10" fill="var(--accent-soft)" />
      <text x="599" y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent)">GENAI &amp; MULTIMODAL</text>
      <text x="530" y="64" fontSize="13.5" fontWeight="700" fill="var(--text-primary)">3. Sprachmodell (LLM)</text>
      <text x="530" y="83" fontSize="11" fill="var(--text-secondary)">Unscharfe Sprache &amp; Medien</text>
      <text x="530" y="100" fontSize="11" fill="var(--text-secondary)">E-Mails, PDFs, Scans, Audio</text>
      <text x="530" y="122" fontSize="10.5" fontWeight="600" fill="var(--accent)">Probabilistisch · braucht Kontrollen</text>

      {/* Bottom band: Hybrid-Sandwich */}
      <rect x="16" y="156" width="728" height="114" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1.2" />
      <text x="32" y="178" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
        OPTIMALE PRAXIS: DAS HYBRID-SANDWICH IM UNTERNEHMENSPROZESS
      </text>

      <rect x="32" y="190" width="196" height="64" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="130" y="213" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--status-mastered)">1. Code-Eingangscheck</text>
      <text x="130" y="231" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Rechte, Format, Spamfilter</text>
      <text x="130" y="246" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">(Deterministisch)</text>

      <line x1="230" y1="222" x2="274" y2="222" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b1)" />

      <rect x="280" y="190" width="200" height="64" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="380" y="213" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">2. LLM-Spracharbeit</text>
      <text x="380" y="231" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Lesen, Strukturieren, Entwurf</text>
      <text x="380" y="246" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">(Probabilistisch)</text>

      <line x1="482" y1="222" x2="526" y2="222" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b1)" />

      <rect x="532" y="190" width="196" height="64" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="630" y="213" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--status-mastered)">3. Code-Prüfung &amp; Buchung</text>
      <text x="630" y="231" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Summen, Limit &gt;500 €, ERP</text>
      <text x="630" y="246" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">(Deterministisch)</text>
    </svg>
  );
}

export function DiagramB2() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="LLM-Mechanik: Tokenizer, Kontextfenster, Prompt Caching, Temperatur, Fast vs. Reasoning Routing"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-b2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: Input + Tokens + Prompt Cache */}
      <rect x="16" y="18" width="214" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="30" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">1. Eingabe &amp; Kontextfenster</text>
      <text x="30" y="59" fontSize="10.5" fill="var(--text-muted)">Der „Schreibtisch“ des Modells</text>

      <rect x="28" y="72" width="190" height="48" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.2" />
      <text x="38" y="91" fontSize="11" fontWeight="700" fill="var(--status-mastered)">Prompt Cache (-50 bis -90 %)</text>
      <text x="38" y="108" fontSize="10" fill="var(--text-primary)">System-Regeln &amp; Handbuch fix</text>

      <rect x="28" y="128" width="190" height="58" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.2" />
      <text x="38" y="146" fontSize="11" fontWeight="700" fill="var(--text-primary)">Aktuelle Aufgabe in Tokens</text>
      <rect x="38" y="155" width="44" height="20" rx="5" fill="var(--accent-soft)" />
      <text x="60" y="169" textAnchor="middle" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--accent)">Rech</text>
      <rect x="86" y="155" width="44" height="20" rx="5" fill="var(--status-review-soft)" />
      <text x="108" y="169" textAnchor="middle" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-review)">nungs</text>
      <rect x="134" y="155" width="46" height="20" rx="5" fill="var(--status-mastered-soft)" />
      <text x="157" y="169" textAnchor="middle" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">-Nr.</text>

      <rect x="28" y="196" width="190" height="46" rx="8" fill="var(--status-danger-soft)" />
      <text x="38" y="215" fontSize="10.5" fontWeight="700" fill="var(--status-danger)">Zu voller Schreibtisch?</text>
      <text x="38" y="231" fontSize="10" fill="var(--text-primary)">„Lost in the Middle“ + hohe Kosten</text>

      <line x1="232" y1="138" x2="268" y2="138" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b2)" />

      {/* Middle: Routing & Temperature */}
      <rect x="274" y="18" width="224" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="288" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">2. Modellwahl &amp; Temperatur</text>
      <text x="288" y="59" fontSize="10.5" fill="var(--text-muted)">Steuerung von Logik vs. Kreativität</text>

      <rect x="288" y="72" width="196" height="50" rx="8" fill="var(--accent-soft)" />
      <text x="298" y="90" fontSize="11" fontWeight="700" fill="var(--accent)">Fast-Modell (Flash/Mini)</text>
      <text x="298" y="107" fontSize="10" fill="var(--text-primary)">Triage, Extraktion · Millisekunden</text>

      <rect x="288" y="130" width="196" height="54" rx="8" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1" />
      <text x="298" y="148" fontSize="11" fontWeight="700" fill="var(--status-review)">Reasoning-Modell (Thinking)</text>
      <text x="298" y="164" fontSize="10" fill="var(--text-primary)">Interne Denkschritte (mehr Tokens)</text>

      <rect x="288" y="194" width="196" height="48" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="298" y="212" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Temperatur-Skala: 0.0 ── 1.0</text>
      <text x="298" y="229" fontSize="10" fill="var(--text-secondary)">0.1 Fakten/JSON · 0.7 Brainstorming</text>

      <line x1="500" y1="138" x2="536" y2="138" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b2)" />

      {/* Right: Output & Hallucination Guard */}
      <rect x="542" y="18" width="202" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="556" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">3. Ausgabe &amp; Schutz</text>
      <text x="556" y="59" fontSize="10.5" fill="var(--text-muted)">Plausibilität ≠ Wahrheit</text>

      <rect x="556" y="76" width="174" height="74" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="566" y="96" fontSize="11" fontWeight="700" fill="var(--status-mastered)">Fakten im Kontext?</text>
      <text x="566" y="114" fontSize="10.5" fill="var(--text-primary)">✓ Belegtes Zitat +</text>
      <text x="566" y="130" fontSize="10.5" fill="var(--text-primary)">✓ Niedrige Temp (0.1)</text>

      <rect x="556" y="164" width="174" height="76" rx="8" fill="var(--status-danger-soft)" stroke="var(--status-danger)" />
      <text x="566" y="184" fontSize="11" fontWeight="700" fill="var(--status-danger)">Wissenslücke im Kontext?</text>
      <text x="566" y="202" fontSize="10.5" fill="var(--text-primary)">→ Risiko: Halluzination!</text>
      <text x="566" y="218" fontSize="10" fill="var(--text-secondary)">Schutz: „Falls unklar: null“</text>
    </svg>
  );
}

export function DiagramB3() {
  return (
    <svg
      viewBox="0 0 760 250"
      role="img"
      aria-label="Vom chaotischen Freitext über JSON Schema (Structured Outputs) per API sicher ins Zielsystem"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-b3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Step 1: Messy email */}
      <rect x="16" y="24" width="212" height="200" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="30" y="48" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">1. Unordentlicher Text</text>
      <rect x="28" y="62" width="188" height="108" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="38" y="82" fontSize="10.5" fill="var(--text-secondary)">„Hallo Team, hier ist Nordwind</text>
      <text x="38" y="99" fontSize="10.5" fill="var(--text-secondary)">AG. Drucker im Lager steht still!</text>
      <text x="38" y="116" fontSize="10.5" fill="var(--text-secondary)">Brauchen dringend Techniker —</text>
      <text x="38" y="133" fontSize="10.5" fill="var(--text-secondary)">Vertragsnr. hab ich grad nicht.“</text>
      <text x="38" y="158" fontSize="10" fill="var(--status-danger)" fontWeight="600">✗ Für ERP direkt unlesbar</text>
      <text x="30" y="196" fontSize="10.5" fill="var(--text-muted)">Spracharbeit durch LLM +</text>
      <text x="30" y="211" fontSize="10.5" fontWeight="600" fill="var(--accent)">Structured Outputs (Schema)</text>

      <line x1="230" y1="124" x2="266" y2="124" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b3)" />

      {/* Step 2: JSON Steckbrief */}
      <rect x="272" y="24" width="232" height="200" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="286" y="48" fontSize="12.5" fontWeight="700" fill="var(--accent)">2. JSON („Digitaler Steckbrief“)</text>
      <rect x="284" y="62" width="208" height="148" rx="8" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1" />
      <text x="296" y="83" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">{'{'}</text>
      <text x="304" y="101" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">"firma": "Nordwind AG",</text>
      <text x="304" y="119" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">"kategorie": "Störung",</text>
      <text x="304" y="137" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">"prioritaet": "hoch",</text>
      <text x="304" y="155" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-review)">"vertrag": null</text>
      <text x="296" y="173" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">{'}'}</text>
      <text x="296" y="198" fontSize="10" fontWeight="600" fill="var(--status-mastered)">✓ Typen &amp; Enums erzwungen (null statt raten)</text>

      <line x1="506" y1="124" x2="542" y2="124" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-b3)" />

      {/* Step 3: API Gateway */}
      <rect x="548" y="24" width="196" height="200" rx="12" fill="var(--bg-canvas)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="562" y="48" fontSize="12.5" fontWeight="700" fill="var(--status-mastered)">3. API („Bestellschalter“)</text>
      <rect x="560" y="64" width="172" height="44" rx="8" fill="var(--status-mastered-soft)" />
      <text x="646" y="84" textAnchor="middle" fontSize="11" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">POST /api/tickets</text>
      <text x="646" y="100" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Prüft Rechte &amp; Schema</text>

      <rect x="560" y="120" width="172" height="90" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="572" y="140" fontSize="11" fontWeight="700" fill="var(--text-primary)">CRM / Jira / ERP</text>
      <text x="572" y="159" fontSize="10.5" fill="var(--text-secondary)">• Ticket #T-9042 angelegt</text>
      <text x="572" y="176" fontSize="10.5" fill="var(--text-secondary)">• Rückfrage: Vertrag fehlt</text>
      <text x="572" y="195" fontSize="10" fontWeight="600" fill="var(--status-mastered)">Kein direkter DB-Durchgriff!</text>
    </svg>
  );
}

export function DiagramB4() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="3-Stufen-Entscheidungskompass für Firmenwissen: System-Prompt, RAG und Fine-Tuning"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Escalation ladder left-to-right */}
      <rect x="16" y="20" width="230" height="230" rx="12" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="30" y="44" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">STUFE 1 · IMMER HIER STARTEN</text>
      <text x="30" y="66" fontSize="14" fontWeight="700" fill="var(--text-primary)">System-Prompt</text>
      <text x="30" y="84" fontSize="11" fontWeight="600" fill="var(--status-mastered)">Bild: „Einseitiger Spickzettel“</text>
      <rect x="28" y="98" width="206" height="104" rx="8" fill="var(--bg-surface)" />
      <text x="38" y="118" fontSize="10.5" fill="var(--text-secondary)">• Bis ~5–10 Seiten stabile Regeln</text>
      <text x="38" y="136" fontSize="10.5" fill="var(--text-secondary)">• Tonalität + Few-Shot-Beispiele</text>
      <text x="38" y="154" fontSize="10.5" fill="var(--text-secondary)">• In 2 Minuten änderbar</text>
      <text x="38" y="172" fontSize="10.5" fill="var(--text-secondary)">• Zero Infrastruktur-Aufwand</text>
      <text x="38" y="192" fontSize="10" fontWeight="700" fill="var(--status-mastered)">80 % aller Prototypen starten hier</text>
      <text x="131" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">Kosten: € · Tempo: Sofort</text>

      <rect x="265" y="20" width="230" height="230" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="279" y="44" fontSize="10.5" fontWeight="700" fill="var(--accent)">STUFE 2 · DYNAMISCHES WISSEN</text>
      <text x="279" y="66" fontSize="14" fontWeight="700" fill="var(--text-primary)">Enterprise-RAG</text>
      <text x="279" y="84" fontSize="11" fontWeight="600" fill="var(--accent)">Bild: „Open-Book-Prüfung“</text>
      <rect x="277" y="98" width="206" height="104" rx="8" fill="var(--bg-surface)" />
      <text x="287" y="118" fontSize="10.5" fill="var(--text-secondary)">• 100 bis Millionen Dokumente</text>
      <text x="287" y="136" fontSize="10.5" fill="var(--text-secondary)">• Embeddings + Vektorsuche</text>
      <text x="287" y="154" fontSize="10.5" fill="var(--text-secondary)">• Tagesaktuelle Preise &amp; PDFs</text>
      <text x="287" y="172" fontSize="10.5" fill="var(--text-secondary)">• Quellenangabe + RBAC-Rechte</text>
      <text x="287" y="192" fontSize="10" fontWeight="700" fill="var(--accent)">Standard für Wiki, Support &amp; HR</text>
      <text x="380" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">Kosten: €€ · Fakten: Immer frisch</text>

      <rect x="514" y="20" width="230" height="230" rx="12" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="528" y="44" fontSize="10.5" fontWeight="700" fill="var(--status-review)">STUFE 3 · SPEZIALMUSTER / VOLUMEN</text>
      <text x="528" y="66" fontSize="14" fontWeight="700" fill="var(--text-primary)">Fine-Tuning</text>
      <text x="528" y="84" fontSize="11" fontWeight="600" fill="var(--status-review)">Bild: „Mehrmonatiges Studium“</text>
      <rect x="526" y="98" width="206" height="104" rx="8" fill="var(--bg-surface)" />
      <text x="536" y="118" fontSize="10.5" fill="var(--text-secondary)">• Prägt Stil &amp; Spezial-Klassifikation</text>
      <text x="536" y="136" fontSize="10.5" fill="var(--text-secondary)">• Braucht 1.000+ geprüfte Beispiele</text>
      <text x="536" y="154" fontSize="10.5" fill="var(--text-secondary)">• Kleines Modell wird extrem schnell</text>
      <text x="536" y="172" fontSize="10.5" fill="var(--status-danger)">✗ Ungeeignet für neue Fakten!</text>
      <text x="536" y="192" fontSize="10" fontWeight="700" fill="var(--status-review)">Erst bei Hochvolumen sinnvoll</text>
      <text x="629" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">Kosten: €€€ · Änderung: Träge</text>
    </svg>
  );
}
