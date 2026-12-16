export function DiagramF1() {
  return (
    <svg
      viewBox="0 0 760 265"
      role="img"
      aria-label="Vergleich Fehlerketten: 10 unkontrollierte Schritte ergeben 59,9 Prozent Erfolg vs. 2-Schritt-Hybrid mit Code-Gate ergibt 96,0 Prozent"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-f1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Top row: Uncontrolled chain */}
      <rect x="16" y="16" width="728" height="106" rx="12" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="32" y="38" fontSize="12" fontWeight="700" fill="var(--status-danger)">
        ANTI-PATTERN: 10 UNGESICHERTE KI-SCHRITTE (je p = 95 %)
      </text>
      <text x="32" y="55" fontSize="10.5" fill="var(--text-secondary)">
        Jeder Schritt verliert etwas Sicherheit — nach 10 Übergaben ohne Code-Check scheitern 40,1 % aller Vorgänge:
      </text>

      {[1, 2, 3, 4, 5, 6].map((n, i) => (
        <g key={n}>
          <rect x={32 + i * 76} y="68" width="58" height="36" rx="8" fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={61 + i * 76} y="85" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">KI {n}</text>
          <text x={61 + i * 76} y="98" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-muted)">95%</text>
          {i < 5 && <line x1={91 + i * 76} y1="86" x2={106 + i * 76} y2="86" stroke="var(--status-danger)" strokeWidth="1.5" />}
        </g>
      ))}
      <text x="498" y="90" fontSize="14" fontWeight="700" fill="var(--status-danger)">… →</text>
      <rect x="536" y="66" width="192" height="40" rx="9" fill="var(--bg-surface)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="632" y="84" textAnchor="middle" fontSize="11.5" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-danger)">
        0,95¹⁰ = 59,9 % Erfolg!
      </text>
      <text x="632" y="99" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Nicht produktionsreif</text>

      {/* Bottom row: Resilient Hybrid */}
      <rect x="16" y="138" width="728" height="112" rx="12" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="32" y="160" fontSize="12" fontWeight="700" fill="var(--status-mastered)">
        ZIEL-ARCHITEKTUR: KÜRZERE KETTE (n = 2) + DETERMINISTISCHES CODE-GATE (je p = 98 %)
      </text>
      <text x="32" y="177" fontSize="10.5" fill="var(--text-secondary)">
        Unnötige LLM-Schritte gestrichen; Summen und Schema hart zwischen den beiden KI-Schritten geprüft:
      </text>

      <rect x="32" y="190" width="132" height="46" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="98" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">KI 1: Extraktion</text>
      <text x="98" y="226" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">98 % Treue</text>

      <line x1="166" y1="213" x2="196" y2="213" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f1)" />

      <rect x="202" y="190" width="144" height="46" rx="9" fill="var(--bg-surface)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="274" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-mastered)">Code-Gate (100 %)</text>
      <text x="274" y="226" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Schema + Mathe + Stammdaten</text>

      <line x1="348" y1="213" x2="378" y2="213" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f1)" />

      <rect x="384" y="190" width="132" height="46" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="450" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">KI 2: Entwurf</text>
      <text x="450" y="226" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">98 % Treue</text>

      <line x1="518" y1="213" x2="546" y2="213" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f1)" />

      <rect x="552" y="190" width="176" height="46" rx="9" fill="var(--bg-surface)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="640" y="210" textAnchor="middle" fontSize="11.5" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">
        0,98² = 96,0 % Erfolg
      </text>
      <text x="640" y="226" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">+ 4 % sauber eskaliert</text>
    </svg>
  );
}

export function DiagramF3() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="Enterprise-RAG-Architektur mit Pre-Retrieval RBAC/ACL Pförtner, Hybrid Search (Vektor + Keyword) und Reranking"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-f3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Column 1: User + Identity */}
      <rect x="16" y="20" width="152" height="232" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="28" y="44" fontSize="12" fontWeight="700" fill="var(--text-primary)">1. Nutzerfrage</text>
      <rect x="26" y="58" width="132" height="64" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="36" y="77" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">„Was steht in</text>
      <text x="36" y="93" fontSize="10.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--accent)">ART-4409</text>
      <text x="36" y="109" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">zu Boni?“</text>

      <rect x="26" y="134" width="132" height="104" rx="8" fill="var(--status-review-soft)" stroke="var(--status-review)" />
      <text x="36" y="154" fontSize="10.5" fontWeight="700" fill="var(--status-review)">SSO-Identität</text>
      <text x="36" y="172" fontSize="10" fill="var(--text-primary)">Rolle: Vertrieb</text>
      <text x="36" y="188" fontSize="10" fill="var(--text-primary)">Gruppen: [Public,</text>
      <text x="36" y="203" fontSize="10" fill="var(--text-primary)">Vertrieb_DACH]</text>
      <text x="36" y="224" fontSize="9.5" fontWeight="700" fill="var(--status-danger)">Kein HR / Vorstand!</text>

      <line x1="170" y1="136" x2="196" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f3)" />

      {/* Column 2: Pre-Retrieval Gate */}
      <rect x="202" y="20" width="166" height="232" rx="12" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="214" y="44" fontSize="12" fontWeight="700" fill="var(--status-mastered)">2. RBAC / ACL-Filter</text>
      <text x="214" y="61" fontSize="10" fill="var(--text-primary)">Pförtner VOR dem Abruf!</text>

      <rect x="212" y="76" width="146" height="52" rx="8" fill="var(--bg-surface)" stroke="var(--status-mastered)" />
      <text x="222" y="96" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">✓ Produkt-Doku</text>
      <text x="222" y="113" fontSize="9.5" fill="var(--text-secondary)">ACL: Vertrieb → Freigegeben</text>

      <rect x="212" y="138" width="146" height="52" rx="8" fill="var(--bg-surface)" stroke="var(--status-danger)" />
      <text x="222" y="158" fontSize="10.5" fontWeight="700" fill="var(--status-danger)">✗ Vorstands-Boni.pdf</text>
      <text x="222" y="175" fontSize="9.5" fill="var(--text-secondary)">Technisch herausgefiltert</text>

      <text x="214" y="216" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">Verlässt niemals</text>
      <text x="214" y="231" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">den Index unbefugt.</text>

      <line x1="370" y1="136" x2="396" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f3)" />

      {/* Column 3: Hybrid Search + Reranking */}
      <rect x="402" y="20" width="170" height="232" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="414" y="44" fontSize="12" fontWeight="700" fill="var(--accent)">3. Hybrid + Rerank</text>
      <text x="414" y="61" fontSize="10" fill="var(--text-primary)">Bedeutung + Exaktcode</text>

      <rect x="412" y="76" width="150" height="48" rx="8" fill="var(--bg-surface)" />
      <text x="422" y="96" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Vektor-Embeddings</text>
      <text x="422" y="113" fontSize="9.5" fill="var(--text-secondary)">Findet Synonyme &amp; Sinn</text>

      <rect x="412" y="132" width="150" height="48" rx="8" fill="var(--bg-surface)" />
      <text x="422" y="152" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Keyword-Suche (BM25)</text>
      <text x="422" y="169" fontSize="9.5" fill="var(--text-secondary)">Findet exakt ART-4409</text>

      <rect x="412" y="188" width="150" height="50" rx="8" fill="var(--bg-surface)" stroke="var(--accent)" />
      <text x="422" y="208" fontSize="10.5" fontWeight="700" fill="var(--accent)">Reranker (Top 3)</text>
      <text x="422" y="224" fontSize="9.5" fill="var(--text-secondary)">Sortiert Best-Treffer nach oben</text>

      <line x1="574" y1="136" x2="600" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f3)" />

      {/* Column 4: LLM with citations */}
      <rect x="606" y="20" width="138" height="232" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="618" y="44" fontSize="12" fontWeight="700" fill="var(--text-primary)">4. Antwort</text>
      <rect x="616" y="64" width="118" height="170" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="626" y="88" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">✓ Belegt</text>
      <text x="626" y="106" fontSize="10" fill="var(--text-secondary)">Wartungsintervall</text>
      <text x="626" y="121" fontSize="10" fill="var(--text-secondary)">laut Doku Stand</text>
      <text x="626" y="136" fontSize="10" fill="var(--text-secondary)">08/2026.</text>
      <text x="626" y="168" fontSize="10" fontWeight="700" fill="var(--status-review)">Zu Boni:</text>
      <text x="626" y="184" fontSize="10" fill="var(--text-secondary)">„Keine Info im</text>
      <text x="626" y="199" fontSize="10" fill="var(--text-secondary)">freigegebenen</text>
      <text x="626" y="214" fontSize="10" fill="var(--text-secondary)">Bereich.“</text>
    </svg>
  );
}

export function DiagramF2() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="Fragiler Gott-Prompt vs. Saubere 3-Schritt-Dekomposition mit JSON I/O-Kontrakten, Few-Shot und Structured Outputs"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-f2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: God prompt */}
      <rect x="16" y="18" width="224" height="232" rx="12" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="30" y="42" fontSize="12" fontWeight="700" fill="var(--status-danger)">ANTI-PATTERN: „GOTT-PROMPT“</text>
      <rect x="28" y="56" width="200" height="122" rx="8" fill="var(--bg-surface)" stroke="var(--status-danger)" strokeWidth="1" />
      <text x="38" y="76" fontSize="10.5" fill="var(--text-primary)">„Lies 40 Seiten RFP, übersetze,</text>
      <text x="38" y="93" fontSize="10.5" fill="var(--text-primary)">bewerte Risiken, kalkuliere Preis</text>
      <text x="38" y="110" fontSize="10.5" fill="var(--text-primary)">und schreib direkt die Mail!“</text>
      <text x="38" y="138" fontSize="10" fill="var(--status-danger)">• Kriterien rutschen unbemerkt durch</text>
      <text x="38" y="155" fontSize="10" fill="var(--status-danger)">• Änderung an A zerbricht B</text>
      <text x="38" y="170" fontSize="10" fill="var(--status-danger)">• Prosa nicht prüfbar</text>
      <text x="128" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-danger)">Nicht wartbar &amp; nicht testbar</text>

      {/* Right: Decomposed pipeline */}
      <rect x="256" y="18" width="488" height="232" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="272" y="42" fontSize="12" fontWeight="700" fill="var(--status-mastered)">
        DEKOMPOSITION MIT HARTEN I/O-KONTRAKTEN + FEW-SHOT
      </text>
      <text x="272" y="59" fontSize="10.5" fill="var(--text-muted)">
        Trennung von System-Rolle, Dokument-Input &amp; JSON-Schema-Übergabe
      </text>

      <rect x="272" y="76" width="134" height="114" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="339" y="97" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent)">Schritt 1: Fakten</text>
      <text x="339" y="115" textAnchor="middle" fontSize="10" fill="var(--text-primary)">K.O.-Kriterien +</text>
      <text x="339" y="130" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Seitenzahl lesen</text>
      <rect x="282" y="142" width="114" height="36" rx="6" fill="var(--bg-surface)" />
      <text x="339" y="158" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--accent)">JSON-Kontrakt 1</text>
      <text x="339" y="171" textAnchor="middle" fontSize="9" fill="var(--text-muted)">null bei Lücke</text>

      <line x1="408" y1="133" x2="436" y2="133" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f2)" />

      <rect x="442" y="76" width="134" height="114" rx="10" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="509" y="97" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--status-review)">Schritt 2: Abgleich</text>
      <text x="509" y="115" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Gegen Produkt-</text>
      <text x="509" y="130" textAnchor="middle" fontSize="10" fill="var(--text-primary)">matrix &amp; Few-Shot</text>
      <rect x="452" y="142" width="114" height="36" rx="6" fill="var(--bg-surface)" />
      <text x="509" y="158" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-review)">JSON-Kontrakt 2</text>
      <text x="509" y="171" textAnchor="middle" fontSize="9" fill="var(--text-muted)">Ampel-Enum</text>

      <line x1="578" y1="133" x2="606" y2="133" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-f2)" />

      <rect x="612" y="76" width="118" height="114" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="671" y="97" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--status-mastered)">Schritt 3: Brief</text>
      <text x="671" y="115" textAnchor="middle" fontSize="10" fill="var(--text-primary)">1-Seiten-Vorlage</text>
      <text x="671" y="130" textAnchor="middle" fontSize="10" fill="var(--text-primary)">für Bid-Board</text>
      <rect x="622" y="142" width="98" height="36" rx="6" fill="var(--bg-surface)" />
      <text x="671" y="158" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">Go / No-Go</text>
      <text x="671" y="171" textAnchor="middle" fontSize="9" fill="var(--text-muted)">Einzeln testbar</text>

      <rect x="272" y="204" width="458" height="32" rx="8" fill="var(--bg-subtle)" />
      <text x="501" y="224" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">
        Strikte Trennung: System-Regel ≠ Fremd-Daten ≠ Tool-Output · Jeder Baustein modular austauschbar
      </text>
    </svg>
  );
}
