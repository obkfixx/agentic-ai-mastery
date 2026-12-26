export function DiagramA1() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="MCP USB-C Standard für Agent-zu-Tools vs. A2A für Agent-zu-Agent und Least-Privilege-Rechtezonen"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-a1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: Agent + User Context + A2A */}
      <rect x="16" y="20" width="194" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="30" y="44" fontSize="12" fontWeight="700" fill="var(--text-primary)">KI-Agent + Nutzer-Token</text>
      <rect x="28" y="58" width="170" height="58" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="113" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">Delegated Auth (SSO)</text>
      <text x="113" y="98" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Handelt NUR mit Rechten</text>
      <text x="113" y="111" textAnchor="middle" fontSize="10" fill="var(--text-primary)">der anfragenden Person</text>

      <rect x="28" y="130" width="170" height="108" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="113" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">MCP vs. A2A</text>
      <text x="38" y="172" fontSize="10" fontWeight="600" fill="var(--accent)">• MCP:</text>
      <text x="80" y="172" fontSize="10" fill="var(--text-secondary)">Agent ↔ Tools/Daten</text>
      <text x="38" y="191" fontSize="10" fontWeight="600" fill="var(--status-review)">• A2A:</text>
      <text x="80" y="191" fontSize="10" fill="var(--text-secondary)">Agent ↔ Agent-Delegation</text>
      <text x="38" y="212" fontSize="9.5" fill="var(--text-muted)">API/MCP stets vor Browser-</text>
      <text x="38" y="226" fontSize="9.5" fill="var(--text-muted)">Klickerei (Computer Use)!</text>

      <line x1="212" y1="136" x2="246" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a1)" />

      {/* Center: MCP Gateway */}
      <rect x="252" y="40" width="136" height="194" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="320" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">MCP-Gateway</text>
      <text x="320" y="84" textAnchor="middle" fontSize="10" fill="var(--text-primary)">(„USB-C Stecker“)</text>
      <rect x="264" y="100" width="112" height="118" rx="8" fill="var(--bg-surface)" />
      <text x="320" y="122" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">✓ Schema-Check</text>
      <text x="320" y="142" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">✓ Least Privilege</text>
      <text x="320" y="162" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">✓ Rate-Limits</text>
      <text x="320" y="182" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">✓ Audit-Logs</text>
      <text x="320" y="204" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">Kein Admin-Key!</text>

      <line x1="390" y1="74" x2="424" y2="56" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a1)" />
      <line x1="390" y1="136" x2="424" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a1)" />
      <line x1="390" y1="198" x2="424" y2="216" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a1)" />

      {/* Right: 3 Permission Zones */}
      <rect x="430" y="18" width="314" height="68" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="444" y="40" fontSize="11.5" fontWeight="700" fill="var(--status-mastered)">ZONE 1 · READ-ONLY (Automatisiert)</text>
      <text x="444" y="57" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">get_order_status, search_it_kb</text>
      <text x="444" y="73" fontSize="9.5" fill="var(--text-secondary)">Maximal 4–7 scharf geschnittene Lese-Tools</text>

      <rect x="430" y="100" width="314" height="70" rx="10" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="444" y="122" fontSize="11.5" fontWeight="700" fill="var(--status-review)">ZONE 2 · WRITE-DRAFT + HITL (Freigabe)</text>
      <text x="444" y="139" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">create_jira_draft, order_draft</text>
      <text x="444" y="155" fontSize="9.5" fill="var(--text-secondary)">Legt nur Entwürfe an · Mensch gibt kostenpflichtig frei</text>

      <rect x="430" y="184" width="314" height="70" rx="10" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="444" y="206" fontSize="11.5" fontWeight="700" fill="var(--status-danger)">ZONE 3 · VERBOTEN (Technisch gesperrt)</text>
      <text x="444" y="223" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--text-primary)">run_raw_sql, delete_records</text>
      <text x="444" y="239" fontSize="9.5" fill="var(--text-secondary)">Niemals offenes SQL oder Löschrechte ans LLM!</text>
    </svg>
  );
}

export function DiagramG2() {
  return (
    <svg
      viewBox="0 0 760 265"
      role="img"
      aria-label="CFO Unit Economics Gleichung: Realisierter Prozesswert vs. Vollkosten inkl. Routing, Prompt Caching und HITL-Prüfzeit"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Left: Value side */}
      <rect x="16" y="18" width="234" height="228" rx="12" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="30" y="42" fontSize="12" fontWeight="700" fill="var(--status-mastered)">1. REALISIERTER WERTHEBEL</text>
      <text x="30" y="59" fontSize="10" fill="var(--text-secondary)">Echter Engpass statt Minuten-Fetzen</text>
      <rect x="28" y="72" width="210" height="158" rx="9" fill="var(--bg-surface)" />
      <text x="40" y="94" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Baseline (Vorher-Messung)</text>
      <text x="40" y="112" fontSize="10" fill="var(--text-secondary)">× Volumen / Monat</text>
      <text x="40" y="129" fontSize="10" fill="var(--text-secondary)">× reale Ersparnis (Std.)</text>
      <text x="40" y="146" fontSize="10" fontWeight="700" fill="var(--accent)">× Adoptions- &amp; Realisier.-Faktor</text>
      <text x="40" y="162" fontSize="9.5" fill="var(--text-muted)">(konservativ 50–70 % ansetzen)</text>
      <line x1="40" y1="176" x2="226" y2="176" stroke="var(--border-subtle)" />
      <text x="40" y="196" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">= Brutto-Monatshebel (€)</text>
      <text x="40" y="214" fontSize="9.5" fill="var(--text-muted)">Nachweisbar an Tag 60</text>

      {/* Minus sign */}
      <circle cx="268" cy="132" r="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
      <text x="268" y="137" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text-primary)">−</text>

      {/* Center: Full Unit Costs */}
      <rect x="288" y="18" width="234" height="228" rx="12" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="302" y="42" fontSize="12" fontWeight="700" fill="var(--status-review)">2. VOLLE UNIT COSTS</text>
      <text x="302" y="59" fontSize="10" fill="var(--text-secondary)">Nicht nur nackte Token-Preise</text>
      <rect x="300" y="72" width="210" height="158" rx="9" fill="var(--bg-surface)" />
      <text x="312" y="94" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Variable Kosten je Fall:</text>
      <text x="312" y="111" fontSize="10" fill="var(--text-secondary)">• Tokens (mit Model-Routing</text>
      <text x="320" y="126" fontSize="10" fill="var(--status-mastered)">&amp; Prompt Caching -50..90 %)</text>
      <text x="312" y="144" fontSize="10" fill="var(--text-secondary)">• Menschliche HITL-Prüfminuten</text>
      <line x1="312" y1="158" x2="498" y2="158" stroke="var(--border-subtle)" />
      <text x="312" y="177" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Fixkosten / Monat:</text>
      <text x="312" y="194" fontSize="10" fill="var(--text-secondary)">• Hosting &amp; Observability</text>
      <text x="312" y="211" fontSize="10" fill="var(--text-secondary)">• 15–25 % Eval- &amp; Prompt-Pflege</text>

      {/* Equals sign */}
      <circle cx="540" cy="132" r="14" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
      <text x="540" y="137" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text-primary)">=</text>

      {/* Right: Payback */}
      <rect x="560" y="18" width="184" height="228" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="652" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">3. CFO-PAYBACK</text>
      <rect x="572" y="64" width="160" height="72" rx="9" fill="var(--bg-surface)" />
      <text x="652" y="88" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">Netto-Hebel / Monat</text>
      <text x="652" y="114" textAnchor="middle" fontSize="16" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">&gt; 0 € Netto</text>

      <rect x="572" y="148" width="160" height="82" rx="9" fill="var(--bg-surface)" />
      <text x="652" y="170" textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">Wave-1 Zielmarke</text>
      <text x="652" y="194" textAnchor="middle" fontSize="15" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--accent)">Payback &lt; 12 Mon.</text>
      <text x="652" y="215" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Finanziert nächste Welle</text>
    </svg>
  );
}

export function DiagramA2() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="Single-Agent Loop (ReAct / Plan-Execute) mit kompaktem State vs. DSGVO-Long-Term Memory und harten Code-Stop-Rules"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-a2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: Orchestrator Loop */}
      <rect x="16" y="18" width="398" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--accent)">ORCHESTRATOR-LOOP (ReAct / Plan-Execute)</text>

      <rect x="34" y="64" width="150" height="58" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="109" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent)">1. Plan / Think</text>
      <text x="109" y="106" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Welches Tool fehlt noch?</text>

      <line x1="186" y1="93" x2="232" y2="93" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a2)" />

      <rect x="238" y="64" width="158" height="58" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" />
      <text x="317" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">2. Tool Act (MCP)</text>
      <text x="317" y="106" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">CRM, Tracking, Bestand</text>

      <line x1="317" y1="124" x2="317" y2="158" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a2)" />

      <rect x="238" y="164" width="158" height="72" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="317" y="186" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--status-mastered)">3. State-Update</text>
      <text x="317" y="203" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Nur kompakte JSON-Fakten</text>
      <text x="317" y="218" textAnchor="middle" fontSize="9.5" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-mastered)">step: 2 / max: 5</text>

      <line x1="236" y1="200" x2="188" y2="200" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a2)" />

      <rect x="34" y="164" width="150" height="72" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" />
      <text x="109" y="186" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">4. Code Stop-Gate?</text>
      <text x="109" y="203" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Fertig / Limit erreicht</text>
      <text x="109" y="218" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">sonst zurück zu (1)</text>

      <line x1="109" y1="162" x2="109" y2="126" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a2)" />

      {/* Right top: State vs Memory */}
      <rect x="430" y="18" width="314" height="114" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="444" y="40" fontSize="12" fontWeight="700" fill="var(--text-primary)">State vs. Long-Term Memory</text>
      <rect x="444" y="52" width="138" height="66" rx="8" fill="var(--accent-soft)" />
      <text x="454" y="70" fontSize="10.5" fontWeight="700" fill="var(--accent)">Short-Term State</text>
      <text x="454" y="86" fontSize="9.5" fill="var(--text-primary)">• Gilt nur 1 Vorgang</text>
      <text x="454" y="101" fontSize="9.5" fill="var(--text-primary)">• Kein 40-Msg-Chatmüll</text>

      <rect x="592" y="52" width="138" height="66" rx="8" fill="var(--status-review-soft)" />
      <text x="602" y="70" fontSize="10.5" fontWeight="700" fill="var(--status-review)">Long-Term Memory</text>
      <text x="602" y="86" fontSize="9.5" fill="var(--text-primary)">• Über Sitzungen hinweg</text>
      <text x="602" y="101" fontSize="9.5" fill="var(--text-primary)">• Strikte Mandanten/DSGVO</text>

      {/* Right bottom: Hard Stop-Rules */}
      <rect x="430" y="144" width="314" height="112" rx="12" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="444" y="167" fontSize="12" fontWeight="700" fill="var(--status-danger)">HARTE STOP-RULES (IM CODE!)</text>
      <text x="444" y="187" fontSize="10.5" fill="var(--text-primary)">• max_steps = 5 | Timeout = 20 s</text>
      <text x="444" y="205" fontSize="10.5" fill="var(--text-primary)">• Budget-Deckel (z. B. max. 0,15 €/Fall)</text>
      <text x="444" y="223" fontSize="10.5" fill="var(--text-primary)">• 2× gleicher Tool-Fehler → Abbruch +</text>
      <text x="454" y="239" fontSize="10" fontWeight="600" fill="var(--status-danger)">geordneter Teil-Entwurf an Mensch</text>
    </svg>
  );
}

export function DiagramG1() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="EU AI Act Risikoklassen inkl. 2025 und 2026 Fristen sowie DACH-Schutzschild (DSGVO, ZDR, Betriebsrat, Shadow AI)"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Left: EU AI Act Risk Pyramid Bars */}
      <rect x="16" y="18" width="386" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">EU AI Act Risikostufen &amp; Fristen</text>

      <rect x="64" y="58" width="290" height="42" rx="8" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="209" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-danger)">VERBOTEN (ab Feb. 2025)</text>
      <text x="209" y="92" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Social Scoring, Emotionserkennung am Arbeitsplatz</text>

      <rect x="46" y="106" width="326" height="46" rx="8" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="209" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-review)">HOCHRISIKO · Anhang III (ab Dez. 2027)</text>
      <text x="209" y="141" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Recruiting-Filter, Personal-Scoring, Kredit · Digital Omnibus</text>

      <rect x="34" y="158" width="350" height="42" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="209" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">BEGRENZT (Art. 50 Transparenz seit Aug. 2026)</text>
      <text x="209" y="191" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Kunden-Chatbots kennzeichnen · GPAI seit Aug. 2025</text>

      <rect x="28" y="206" width="362" height="38" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="209" y="224" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-mastered)">MINIMAL + ART. 4 AI LITERACY (Aufsicht seit Aug. 2026)</text>
      <text x="209" y="238" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Alltags-Entwürfe · Teams rollengerecht schulen</text>

      {/* Right: DACH Compliance Shield */}
      <rect x="418" y="18" width="326" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="434" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">DACH-Umsetzung: 4 Schutzanker</text>

      <rect x="434" y="58" width="294" height="42" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="446" y="76" fontSize="10.5" fontWeight="700" fill="var(--accent)">1. DSGVO &amp; Zero Data Retention (ZDR)</text>
      <text x="446" y="92" fontSize="9.5" fill="var(--text-secondary)">EU-Hosting, AVV, kein Modelltraining mit Firmendaten</text>

      <rect x="434" y="106" width="294" height="42" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="446" y="124" fontSize="10.5" fontWeight="700" fill="var(--status-review)">2. Betriebsrat (§ 87 Abs. 1 Nr. 6 BetrVG)</text>
      <text x="446" y="140" fontSize="9.5" fill="var(--text-secondary)">Rahmenvereinbarung ohne Einzel-Leistungskontrolle</text>

      <rect x="434" y="154" width="294" height="42" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="446" y="172" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">3. Shadow AI per „Paved Road“ lösen</text>
      <text x="446" y="188" fontSize="9.5" fill="var(--text-secondary)">Bequemes SSO-Portal + Ampel-Regeln (Grün/Gelb/Rot)</text>

      <rect x="434" y="202" width="294" height="42" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="446" y="220" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">4. IP / Urheberrecht &amp; Open-Weight</text>
      <text x="446" y="236" fontSize="9.5" fill="var(--text-secondary)">Sovereign/On-Prem für Hochschutz · Output vor Kunden-Abgabe prüfen</text>
    </svg>
  );
}

export function DiagramA3() {
  return (
    <svg
      viewBox="0 0 760 280"
      role="img"
      aria-label="Die 5 Multi-Agent Orchestrierungs-Patterns: Chaining, Routing, Parallelization, Orchestrator-Worker und Evaluator-Optimizer mit JSON Handoff"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-a3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Row 1: Chaining, Routing, Parallelization */}
      <rect x="16" y="16" width="230" height="114" rx="11" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="30" y="37" fontSize="11.5" fontWeight="700" fill="var(--accent)">1. Prompt Chaining</text>
      <rect x="30" y="52" width="52" height="28" rx="6" fill="var(--accent-soft)" />
      <text x="56" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">KI A</text>
      <line x1="84" y1="66" x2="100" y2="66" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="104" y="52" width="54" height="28" rx="6" fill="var(--status-mastered-soft)" />
      <text x="131" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-mastered)">Gate</text>
      <line x1="160" y1="66" x2="176" y2="66" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="180" y="52" width="52" height="28" rx="6" fill="var(--accent-soft)" />
      <text x="206" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">KI B</text>
      <text x="30" y="102" fontSize="9.5" fill="var(--text-secondary)">Feste Abfolge mit Code-Prüfung</text>
      <text x="30" y="117" fontSize="9.5" fontWeight="600" fill="var(--status-mastered)">Einfach · günstig · stabil</text>

      <rect x="265" y="16" width="230" height="114" rx="11" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="279" y="37" fontSize="11.5" fontWeight="700" fill="var(--accent)">2. Routing (Triage-Weiche)</text>
      <rect x="279" y="58" width="58" height="32" rx="6" fill="var(--status-review-soft)" />
      <text x="308" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-review)">Router</text>
      <line x1="339" y1="66" x2="368" y2="54" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arrow-a3)" />
      <line x1="339" y1="82" x2="368" y2="94" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arrow-a3)" />
      <rect x="374" y="42" width="106" height="22" rx="5" fill="var(--accent-soft)" />
      <text x="427" y="57" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--accent)">Fast-Pfad (günstig)</text>
      <rect x="374" y="82" width="106" height="22" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="427" y="97" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--text-primary)">Experten-Pfad</text>
      <text x="279" y="119" fontSize="9.5" fill="var(--text-secondary)">Löst + Chaining ~70 % aller Fälle</text>

      <rect x="514" y="16" width="230" height="114" rx="11" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="528" y="37" fontSize="11.5" fontWeight="700" fill="var(--accent)">3. Parallelization</text>
      <rect x="530" y="47" width="84" height="18" rx="4" fill="var(--accent-soft)" />
      <text x="572" y="59" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Legal-Check</text>
      <rect x="530" y="69" width="84" height="18" rx="4" fill="var(--accent-soft)" />
      <text x="572" y="81" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Preis-Check</text>
      <rect x="530" y="91" width="84" height="18" rx="4" fill="var(--accent-soft)" />
      <text x="572" y="103" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Security-Check</text>
      <line x1="616" y1="78" x2="646" y2="78" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="652" y="56" width="76" height="44" rx="7" fill="var(--status-mastered-soft)" />
      <text x="690" y="81" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-mastered)">Summe</text>
      <text x="528" y="122" fontSize="9.5" fill="var(--text-secondary)">Gleichzeitig = 3× schneller</text>

      {/* Row 2: Orchestrator-Worker + Evaluator-Optimizer + Handoff bar */}
      <rect x="16" y="142" width="356" height="84" rx="11" fill="var(--bg-canvas)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="30" y="163" fontSize="11.5" fontWeight="700" fill="var(--status-review)">4. Orchestrator-Worker (Nur bei echtem Bedarf)</text>
      <rect x="30" y="174" width="102" height="36" rx="7" fill="var(--status-review-soft)" />
      <text x="81" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-review)">Planer (Dynam.)</text>
      <line x1="134" y1="192" x2="162" y2="192" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="168" y="174" width="94" height="36" rx="7" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="215" y="196" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">Fach-Worker</text>
      <line x1="264" y1="192" x2="290" y2="192" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="296" y="174" width="64" height="36" rx="7" fill="var(--status-mastered-soft)" />
      <text x="328" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-mastered)">Merge</text>

      <rect x="388" y="142" width="356" height="84" rx="11" fill="var(--bg-canvas)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="402" y="163" fontSize="11.5" fontWeight="700" fill="var(--accent)">5. Evaluator-Optimizer (max. 2 Schleifen!)</text>
      <rect x="402" y="174" width="102" height="36" rx="7" fill="var(--accent-soft)" />
      <text x="453" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">Generator</text>
      <line x1="506" y1="184" x2="546" y2="184" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <line x1="546" y1="201" x2="508" y2="201" stroke="var(--status-review)" strokeWidth="1.6" markerEnd="url(#arrow-a3)" />
      <rect x="552" y="174" width="176" height="36" rx="7" fill="var(--status-review-soft)" />
      <text x="640" y="191" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-review)">Prüf-Rubrik / Guardrail</text>
      <text x="640" y="204" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">Abbruch nach 2 Runden → HITL</text>

      <rect x="16" y="236" width="728" height="30" rx="8" fill="var(--bg-subtle)" />
      <text x="380" y="255" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">
        Saubere Handoffs: Immer kompaktes Übergabe-JSON {'{klausel, ampel, fundstelle, status}'} statt Prosa-Chatverläufe weiterreichen!
      </text>
    </svg>
  );
}

export function DiagramA4() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="Defense-in-Depth 4 Schutzschichten gegen Prompt Injection und Circuit Breaker zu Degraded Mode bei Störungen"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-a4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: Defense-in-Depth 4 layers */}
      <rect x="16" y="18" width="464" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Defense-in-Depth: 4 Schutzschichten gegen Angriffe</text>

      <rect x="32" y="56" width="432" height="42" rx="8" fill="var(--status-danger-soft)" stroke="var(--status-danger)" />
      <text x="44" y="74" fontSize="10.5" fontWeight="700" fill="var(--status-danger)">Schicht 1 · Input-Isolation &amp; Delimiter</text>
      <text x="44" y="90" fontSize="9.5" fill="var(--text-primary)">Fremde E-Mails/PDFs streng als Daten markieren; „SYSTEM OVERRIDE“ scannen</text>

      <rect x="32" y="104" width="432" height="42" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="44" y="122" fontSize="10.5" fontWeight="700" fill="var(--accent)">Schicht 2 · Output-Validator &amp; PII-Schutz</text>
      <text x="44" y="138" fontSize="9.5" fill="var(--text-primary)">Prüft JSON-Schema, blockt verbotene Datenlecks &amp; Log-Maskierung</text>

      <rect x="32" y="152" width="432" height="44" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="44" y="170" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Schicht 3 · Harte Tool-Limits (Least Privilege) — DIE ECHTE MAUER</text>
      <text x="44" y="186" fontSize="9.5" fill="var(--text-primary)">Code lehnt z. B. refund(5000) deterministisch ab (Max 50 € + Entwurfs-Pflicht)</text>

      <rect x="32" y="202" width="432" height="38" rx="8" fill="var(--status-review-soft)" stroke="var(--status-review)" />
      <text x="44" y="220" fontSize="10.5" fontWeight="700" fill="var(--status-review)">Schicht 4 · Full-Stack Observability &amp; HITL</text>
      <text x="44" y="234" fontSize="9.5" fill="var(--text-primary)">Jeder Trace protokolliert; kritische Aktionen warten auf Menschen-Freigabe</text>

      <line x1="482" y1="135" x2="508" y2="135" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a4)" />

      {/* Right: Circuit Breaker */}
      <rect x="514" y="18" width="230" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="530" y="42" fontSize="12.5" fontWeight="700" fill="var(--status-review)">Circuit Breaker („Sicherung“)</text>

      <rect x="528" y="58" width="202" height="78" rx="9" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="540" y="78" fontSize="10.5" fontWeight="700" fill="var(--status-danger)">Löst automatisch aus bei:</text>
      <text x="540" y="96" fontSize="10" fill="var(--text-secondary)">• Fehlerrate &gt;= 15 % in 5 Min.</text>
      <text x="540" y="112" fontSize="10" fill="var(--text-secondary)">• Tages-Token-Budget &gt; 150 %</text>
      <text x="540" y="128" fontSize="10" fill="var(--text-secondary)">• API-503-Timeout-Welle</text>

      <line x1="629" y1="138" x2="629" y2="164" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-a4)" />

      <rect x="528" y="170" width="202" height="68" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="629" y="191" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-mastered)">Degraded Mode aktiv</text>
      <text x="629" y="209" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Klassisches Formular &amp; Queue</text>
      <text x="629" y="224" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Kein Auftragsverlust im Betrieb</text>
    </svg>
  );
}
