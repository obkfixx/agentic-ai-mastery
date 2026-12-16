export function DiagramW1() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="4-Filter-Discovery-Trichter und Entscheidungsweiche Buy vs. Orchestrate vs. Klassisches ML vs. Ablehnen"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-w1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: 4-Filter Funnel */}
      <rect x="16" y="18" width="276" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="30" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Use-Case-Filter vor Budget-Freigabe</text>
      <text x="30" y="58" fontSize="10" fill="var(--text-muted)">Von 14 Wunsch-Ideen zu 2 echten Pilotprojekten</text>

      <rect x="28" y="70" width="252" height="38" rx="8" fill="var(--accent-soft)" />
      <text x="40" y="88" fontSize="11" fontWeight="700" fill="var(--accent)">1. Engpass &amp; Volumen (&gt;500/Monat)</text>
      <text x="40" y="102" fontSize="9.5" fill="var(--text-secondary)">Kein Gimmick ohne Durchsatz-Hebel</text>

      <rect x="38" y="114" width="232" height="38" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="50" y="132" fontSize="11" fontWeight="700" fill="var(--text-primary)">2. Daten- &amp; Tabellen-Reife</text>
      <text x="50" y="146" fontSize="9.5" fill="var(--text-secondary)">Sprache (LLM) vs. Zahlentabellen (ML)</text>

      <rect x="48" y="158" width="212" height="38" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="60" y="176" fontSize="11" fontWeight="700" fill="var(--text-primary)">3. Asymmetrische Fehlerfolgen</text>
      <text x="60" y="190" fontSize="9.5" fill="var(--text-secondary)">Wave 1: hoher Wert, geringes Risiko</text>

      <rect x="58" y="202" width="192" height="38" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="154" y="220" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-mastered)">4. Messbare Baseline</text>
      <text x="154" y="234" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Vorher-Nachher-KPI fixiert</text>

      <line x1="294" y1="138" x2="328" y2="138" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-w1)" />

      {/* Right: 2x2 Architecture Choice */}
      <rect x="334" y="18" width="410" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="350" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Strategische Liefer-Entscheidung</text>

      <rect x="350" y="58" width="182" height="88" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="362" y="79" fontSize="12" fontWeight="700" fill="var(--status-mastered)">BUY (~80 %)</text>
      <text x="362" y="96" fontSize="10.5" fill="var(--text-primary)">Standard-SaaS einkaufen</text>
      <text x="362" y="112" fontSize="10" fill="var(--text-secondary)">• Meeting-Notizen, Suche</text>
      <text x="362" y="128" fontSize="10" fill="var(--text-secondary)">• SSO + AVV, Start in 14 Tagen</text>

      <rect x="546" y="58" width="182" height="88" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="558" y="79" fontSize="12" fontWeight="700" fill="var(--accent)">ORCHESTRATE (~20 %)</text>
      <text x="558" y="96" fontSize="10.5" fill="var(--text-primary)">Kernprozess an ERP/CRM</text>
      <text x="558" y="112" fontSize="10" fill="var(--text-secondary)">• Cloud EU/ZDR oder Open-Weight</text>
      <text x="558" y="128" fontSize="10" fill="var(--text-secondary)">• Echter Wettbewerbsvorteil</text>

      <rect x="350" y="156" width="182" height="86" rx="10" fill="var(--status-review-soft)" stroke="var(--status-review)" />
      <text x="362" y="177" fontSize="12" fontWeight="700" fill="var(--status-review)">KLASSISCHES ML</text>
      <text x="362" y="194" fontSize="10.5" fill="var(--text-primary)">Strukturierte Prognosen</text>
      <text x="362" y="210" fontSize="10" fill="var(--text-secondary)">• Churn, Demand, Scoring</text>
      <text x="362" y="226" fontSize="10" fill="var(--text-secondary)">• Günstiger &amp; genauer als LLM</text>

      <rect x="546" y="156" width="182" height="86" rx="10" fill="var(--status-danger-soft)" stroke="var(--status-danger)" />
      <text x="558" y="177" fontSize="12" fontWeight="700" fill="var(--status-danger)">BUILD / HYPE ABLEHNEN</text>
      <text x="558" y="194" fontSize="10.5" fill="var(--text-primary)">Kein eigenes Basis-LLM</text>
      <text x="558" y="210" fontSize="10" fill="var(--text-secondary)">• Millionenaufwand ohne Nutzen</text>
      <text x="558" y="226" fontSize="10" fill="var(--text-secondary)">• Hochrisiko aus Wave 1 schieben</text>
    </svg>
  );
}

export function DiagramW3() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="Asymmetrische Fehlerkosten (False Positive vs. False Negative) und 3-Stufen-Eval-Pyramide"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Left: Asymmetric error cost matrix */}
      <rect x="16" y="18" width="382" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Asymmetrische Fehlerkosten (Warum 91 % täuschen)</text>

      <rect x="32" y="58" width="170" height="84" rx="10" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="117" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-mastered)">True Positive / Negative</text>
      <text x="117" y="100" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Korrekt erkannt oder</text>
      <text x="117" y="116" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">sauber durchgewunken</text>
      <text x="117" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--status-mastered)">0 € Folgeschaden</text>

      <rect x="214" y="58" width="170" height="84" rx="10" fill="var(--status-review-soft)" stroke="var(--status-review)" />
      <text x="299" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--status-review)">False Positive („Fehlalarm“)</text>
      <text x="299" y="100" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Guter Vertrag unnötig zur</text>
      <text x="299" y="116" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">2-Min-Prüfung markiert</text>
      <text x="299" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--status-review)">~3–5 € Prüfaufwand</text>

      <rect x="32" y="152" width="352" height="86" rx="10" fill="var(--status-danger-soft)" stroke="var(--status-danger)" strokeWidth="1.5" />
      <text x="48" y="175" fontSize="12" fontWeight="700" fill="var(--status-danger)">⚠ False Negative („Übersehenes Risiko“)</text>
      <text x="48" y="195" fontSize="11" fill="var(--text-primary)">Abgelaufenes Zertifikat oder teure Strafklausel wird als „OK“ durchgewunken.</text>
      <text x="48" y="216" fontSize="11" fontWeight="700" style={{ fontFamily: 'var(--font-mono)' }} fill="var(--status-danger)">
        Schaden: 5.000 € – 50.000 €+ (Haftung / Audit / Betrug)
      </text>

      {/* Right: 3-Layer Eval Pipeline */}
      <rect x="414" y="18" width="330" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="430" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">3-Stufen-Eval auf dem Golden Dataset</text>
      <text x="430" y="58" fontSize="10" fill="var(--text-muted)">Kein Release ohne grünes Qualitäts-Gate</text>

      <rect x="430" y="72" width="298" height="52" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="444" y="92" fontSize="11" fontWeight="700" fill="var(--status-mastered)">1. Deterministische Code-Checks (zuerst)</text>
      <text x="444" y="110" fontSize="10" fill="var(--text-primary)">JSON-Schema, Pflichtfelder, Summen, Zitat im Text?</text>

      <rect x="430" y="132" width="298" height="54" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="444" y="152" fontSize="11" fontWeight="700" fill="var(--accent)">2. Kalibrierter LLM-as-a-Judge</text>
      <text x="444" y="170" fontSize="10" fill="var(--text-primary)">Prüft Tonalität &amp; Vollständigkeit (gegen Längen-Bias eichen)</text>

      <rect x="430" y="194" width="298" height="46" rx="9" fill="var(--bg-surface)" stroke="var(--border-strong)" />
      <text x="444" y="213" fontSize="11" fontWeight="700" fill="var(--text-primary)">3. Fach-Stichprobe &amp; Regressions-Set</text>
      <text x="444" y="229" fontSize="10" fill="var(--text-secondary)">Jeder Live-Fehler wandert dauerhaft ins Golden Dataset</text>
    </svg>
  );
}

export function DiagramW2() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="Risiko-basierte Weiche zwischen HOTL (Routine mit Stichprobe) und HITL (Side-by-Side Belegansicht gegen Automation Bias)"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-w2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Left: KI Draft + Triage Trigger */}
      <rect x="16" y="70" width="170" height="128" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="101" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">KI-Vorbereitung</text>
      <text x="101" y="116" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Entwurf + Konfidenz +</text>
      <text x="101" y="132" textAnchor="middle" fontSize="10.5" fill="var(--text-primary)">Original-Zitat</text>
      <rect x="28" y="148" width="146" height="36" rx="7" fill="var(--bg-surface)" />
      <text x="101" y="164" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">Eskalations-Trigger?</text>
      <text x="101" y="177" textAnchor="middle" fontSize="9" fill="var(--text-muted)">Betrag / Unsicherheit / Recht</text>

      {/* Branch arrows */}
      <path d="M 188 110 L 234 72" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-w2)" fill="none" />
      <path d="M 188 158 L 234 196" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-w2)" fill="none" />

      {/* Top Path: HOTL */}
      <rect x="240" y="16" width="504" height="106" rx="12" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="256" y="39" fontSize="12" fontWeight="700" fill="var(--status-mastered)">
        PFAD A · HUMAN-ON-THE-LOOP (HOTL): Eindeutige Routine (&lt; 100 €, hohe Konfidenz)
      </text>
      <rect x="256" y="52" width="148" height="54" rx="8" fill="var(--bg-surface)" />
      <text x="330" y="73" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Auto-Ausführung</text>
      <text x="330" y="90" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Spart 70–80 % Routine</text>

      <rect x="418" y="52" width="150" height="54" rx="8" fill="var(--bg-surface)" />
      <text x="493" y="73" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">5 % Stichproben-Audit</text>
      <text x="493" y="90" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Laufende Qualitätskurve</text>

      <rect x="582" y="52" width="146" height="54" rx="8" fill="var(--bg-surface)" />
      <text x="655" y="73" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Live-Alerts</text>
      <text x="655" y="90" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Stopp bei Drift / Spikes</text>

      {/* Bottom Path: HITL + Anti Automation Bias */}
      <rect x="240" y="138" width="504" height="116" rx="12" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="256" y="161" fontSize="12" fontWeight="700" fill="var(--status-review)">
        PFAD B · HUMAN-IN-THE-LOOP (HITL): Trigger ausgelöst → Gegen Automation Bias sichern!
      </text>
      <rect x="256" y="174" width="148" height="64" rx="8" fill="var(--bg-surface)" />
      <text x="330" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">Side-by-Side Beleg</text>
      <text x="330" y="210" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Links Original-Klausel</text>
      <text x="330" y="224" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Rechts KI-Vorschlag</text>

      <rect x="418" y="174" width="150" height="64" rx="8" fill="var(--bg-surface)" stroke="var(--status-danger)" strokeWidth="1" />
      <text x="493" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-danger)">Gezielte Reibung</text>
      <text x="493" y="210" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Kein Vorab-Häkchen,</text>
      <text x="493" y="224" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Unsicherheit rot markiert</text>

      <rect x="582" y="174" width="146" height="64" rx="8" fill="var(--bg-surface)" />
      <text x="655" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent)">Korrektur → Eval</text>
      <text x="655" y="210" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Menschliche Entscheidung</text>
      <text x="655" y="224" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">verbessert nächstes Set</text>
    </svg>
  );
}
