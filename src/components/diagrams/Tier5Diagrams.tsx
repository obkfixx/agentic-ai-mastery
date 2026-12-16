export function DiagramT1() {
  return (
    <svg
      viewBox="0 0 760 270"
      role="img"
      aria-label="Vergleich Adoptionskurven: Kühler IT-Launch ohne Change-Design vs. Peer-Champions und Psychologische Sicherheit"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Left: Adoption curve SVG */}
      <rect x="16" y="18" width="420" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Adoption in 12 Wochen: Technik allein vs. Change-Design</text>

      {/* Grid lines */}
      <line x1="58" y1="68" x2="58" y2="210" stroke="var(--border-strong)" strokeWidth="1.2" />
      <line x1="58" y1="210" x2="412" y2="210" stroke="var(--border-strong)" strokeWidth="1.2" />
      <line x1="58" y1="102" x2="412" y2="102" stroke="var(--border-subtle)" strokeDasharray="4 4" />
      <line x1="58" y1="156" x2="412" y2="156" stroke="var(--border-subtle)" strokeDasharray="4 4" />

      <text x="50" y="106" textAnchor="end" fontSize="9.5" fill="var(--text-muted)">75%</text>
      <text x="50" y="160" textAnchor="end" fontSize="9.5" fill="var(--text-muted)">40%</text>
      <text x="50" y="213" textAnchor="end" fontSize="9.5" fill="var(--text-muted)">0%</text>
      <text x="70" y="226" fontSize="9.5" fill="var(--text-muted)">W1</text>
      <text x="230" y="226" fontSize="9.5" fill="var(--text-muted)">W6</text>
      <text x="392" y="226" fontSize="9.5" fill="var(--text-muted)">W12</text>

      {/* Good curve */}
      <path
        d="M 66 196 C 140 164, 210 112, 404 82"
        fill="none"
        stroke="var(--status-mastered)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="238" y="62" width="166" height="24" rx="6" fill="var(--status-mastered-soft)" />
      <text x="321" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-mastered)">
        Mit Champions &amp; Sandbox (~76 %)
      </text>

      {/* Poor curve */}
      <path
        d="M 66 194 C 130 165, 190 176, 404 190"
        fill="none"
        stroke="var(--status-danger)"
        strokeWidth="2.5"
        strokeDasharray="6 4"
        strokeLinecap="round"
      />
      <rect x="218" y="178" width="184" height="24" rx="6" fill="var(--status-danger-soft)" />
      <text x="310" y="194" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--status-danger)">
        Nur Rundmail + Druck (~14 %)
      </text>

      {/* Right: 4 Levers */}
      <rect x="452" y="18" width="292" height="234" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="468" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Die 4 Change-Hebel</text>

      <rect x="468" y="58" width="260" height="42" rx="8" fill="var(--status-mastered-soft)" />
      <text x="480" y="76" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">1. Zukunfts-Deal (keine Angst)</text>
      <text x="480" y="92" fontSize="9.5" fill="var(--text-primary)">Zeitgewinn fließt zuerst in Qualität &amp; Skills</text>

      <rect x="468" y="106" width="260" height="42" rx="8" fill="var(--accent-soft)" />
      <text x="480" y="124" fontSize="10.5" fontWeight="700" fill="var(--accent)">2. Psychologische Sicherheit</text>
      <text x="480" y="140" fontSize="9.5" fill="var(--text-primary)">Gemeldete KI-Fehler belohnen („Bug Bounty“)</text>

      <rect x="468" y="154" width="260" height="42" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="480" y="172" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">3. Peer-Champions (1 : 18)</text>
      <text x="480" y="188" fontSize="9.5" fill="var(--text-secondary)">Geschützte Projektzeit + Team-Sprechstunden</text>

      <rect x="468" y="202" width="260" height="40" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
      <text x="480" y="220" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">4. Aktive Nutzung statt Logins</text>
      <text x="480" y="235" fontSize="9.5" fill="var(--text-secondary)">Wöchentliche Prozess-Quote nach 30/60/90 Tagen</text>
    </svg>
  );
}

export function DiagramT2() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="Hub-and-Spoke Center of Excellence Netzwerk links und 3-Stufen-Enablement-Pyramide inklusive Artikel 4 EU AI Act rechts"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Left: Hub-and-Spoke */}
      <rect x="16" y="18" width="404" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">Hub-and-Spoke Operating Model</text>

      {/* Connector lines */}
      <line x1="218" y1="146" x2="100" y2="86" stroke="var(--accent)" strokeWidth="2" />
      <line x1="218" y1="146" x2="336" y2="86" stroke="var(--accent)" strokeWidth="2" />
      <line x1="218" y1="146" x2="100" y2="212" stroke="var(--accent)" strokeWidth="2" />
      <line x1="218" y1="146" x2="336" y2="212" stroke="var(--accent)" strokeWidth="2" />

      {/* Spokes */}
      <rect x="34" y="64" width="120" height="44" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="94" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Spoke Vertrieb</text>
      <text x="94" y="99" textAnchor="middle" fontSize="9" fill="var(--text-primary)">ROI &amp; Golden Data</text>

      <rect x="282" y="64" width="120" height="44" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="342" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Spoke Service</text>
      <text x="342" y="99" textAnchor="middle" fontSize="9" fill="var(--text-primary)">Workflow &amp; Triage</text>

      <rect x="34" y="192" width="120" height="44" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="94" y="212" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Spoke Einkauf</text>
      <text x="94" y="227" textAnchor="middle" fontSize="9" fill="var(--text-primary)">Bottlenecks &amp; Tests</text>

      <rect x="282" y="192" width="120" height="44" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="342" y="212" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Spoke Finance/HR</text>
      <text x="342" y="227" textAnchor="middle" fontSize="9" fill="var(--text-primary)">Prozess-Ownership</text>

      {/* Center Hub */}
      <rect x="148" y="114" width="140" height="68" rx="12" fill="var(--accent)" />
      <text x="218" y="137" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-fg)">Zentraler HUB</text>
      <text x="218" y="153" textAnchor="middle" fontSize="9.5" fill="var(--accent-fg)">LLM- &amp; MCP-Gateway</text>
      <text x="218" y="168" textAnchor="middle" fontSize="9.5" fill="var(--accent-fg)">Evals · FinOps · AI Act</text>

      {/* Right: 3-Tier Enablement Pyramid */}
      <rect x="436" y="18" width="308" height="238" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="452" y="42" fontSize="12.5" fontWeight="700" fill="var(--text-primary)">3-Stufen-Enablement (Art. 4 AI Literacy)</text>

      <rect x="496" y="64" width="188" height="48" rx="9" fill="var(--status-review-soft)" stroke="var(--status-review)" />
      <text x="590" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-review)">Stufe 3 · Deep Builders &amp; Gov</text>
      <text x="590" y="100" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">MCP, Guardrails, Observability, Recht</text>

      <rect x="468" y="122" width="244" height="52" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="590" y="143" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent)">Stufe 2 · PMs &amp; Champions</text>
      <text x="590" y="160" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Dekomposition, pⁿ, Evals, HITL, ROI</text>

      <rect x="448" y="184" width="284" height="56" rx="9" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" />
      <text x="590" y="205" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-mastered)">Stufe 1 · Alle Mitarbeitenden (Pflicht)</text>
      <text x="590" y="222" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Grenzen, Datenschutz, Shadow-AI-Regeln</text>
    </svg>
  );
}

export function DiagramT3() {
  return (
    <svg
      viewBox="0 0 760 275"
      role="img"
      aria-label="70/20/10 Executive Portfolio-Aufteilung und 30/60/90-Tage-Transformations-Roadmap mit drei Go-Live-Gates"
      className="w-full h-auto block"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <defs>
        <marker id="arrow-t3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Top: 70 / 20 / 10 Portfolio Bar */}
      <rect x="16" y="16" width="728" height="92" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <text x="32" y="38" fontSize="12" fontWeight="700" fill="var(--text-primary)">
        AUSGEWOGENES EXECUTIVE-PORTFOLIO: 70 / 20 / 10-REGEL
      </text>

      <rect x="32" y="48" width="474" height="46" rx="8" fill="var(--status-mastered-soft)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <text x="269" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--status-mastered)">
        70 % Core &amp; Quick Wins (Buy + ACL-RAG)
      </text>
      <text x="269" y="84" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">Payback &lt; 6 Mon. · Finanziert Vertrauen</text>

      <rect x="514" y="48" width="144" height="46" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="586" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">20 % Workflows</text>
      <text x="586" y="84" textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">ERP/MCP + Evals</text>

      <rect x="666" y="48" width="62" height="46" rx="8" fill="var(--status-review-soft)" stroke="var(--status-review)" strokeWidth="1.5" />
      <text x="697" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--status-review)">10 %</text>
      <text x="697" y="84" textAnchor="middle" fontSize="9" fill="var(--text-primary)">Agenten</text>

      {/* Bottom: 30 / 60 / 90 Roadmap */}
      <rect x="16" y="122" width="224" height="136" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <rect x="28" y="132" width="106" height="20" rx="6" fill="var(--accent-soft)" />
      <text x="81" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">TAGE 1–30</text>
      <text x="30" y="170" fontSize="12" fontWeight="700" fill="var(--text-primary)">Fundament &amp; Trust</text>
      <text x="30" y="188" fontSize="10" fill="var(--text-secondary)">• Betriebsrat + DSGVO-Portal</text>
      <text x="30" y="204" fontSize="10" fill="var(--text-secondary)">• Baseline + Golden Dataset</text>
      <text x="30" y="220" fontSize="10" fill="var(--text-secondary)">• Peer-Champions gewählt</text>
      <text x="30" y="242" fontSize="10" fontWeight="700" fill="var(--status-mastered)">Gate 1: Legal &amp; Eval-Set grün</text>

      <line x1="242" y1="190" x2="262" y2="190" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-t3)" />

      <rect x="268" y="122" width="224" height="136" rx="12" fill="var(--bg-canvas)" stroke="var(--border-strong)" strokeWidth="1.5" />
      <rect x="280" y="132" width="106" height="20" rx="6" fill="var(--status-review-soft)" />
      <text x="333" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--status-review)">TAGE 31–60</text>
      <text x="282" y="170" fontSize="12" fontWeight="700" fill="var(--text-primary)">Leuchtturm live</text>
      <text x="282" y="188" fontSize="10" fill="var(--text-secondary)">• Kern-Workflow im HITL</text>
      <text x="282" y="204" fontSize="10" fill="var(--text-secondary)">• Observability &amp; Breaker</text>
      <text x="282" y="220" fontSize="10" fill="var(--text-secondary)">• Wöchentl. Sprechstunden</text>
      <text x="282" y="242" fontSize="10" fontWeight="700" fill="var(--status-mastered)">Gate 2: &lt;2 % krit. Eval-Fehler</text>

      <line x1="494" y1="190" x2="514" y2="190" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-t3)" />

      <rect x="520" y="122" width="224" height="136" rx="12" fill="var(--bg-canvas)" stroke="var(--status-mastered)" strokeWidth="1.5" />
      <rect x="532" y="132" width="106" height="20" rx="6" fill="var(--status-mastered-soft)" />
      <text x="585" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--status-mastered)">TAGE 61–90</text>
      <text x="534" y="170" fontSize="12" fontWeight="700" fill="var(--text-primary)">Wertbeleg &amp; Scale</text>
      <text x="534" y="188" fontSize="10" fill="var(--text-secondary)">• Tag-60/90 CFO-Abgleich</text>
      <text x="534" y="204" fontSize="10" fill="var(--text-secondary)">• 10 %-Sandbox-Experiment</text>
      <text x="534" y="220" fontSize="10" fill="var(--text-secondary)">• Hub-and-Spoke Rollout</text>
      <text x="534" y="242" fontSize="10" fontWeight="700" fill="var(--status-mastered)">Gate 3: Payback &amp; Adoption OK</text>
    </svg>
  );
}
