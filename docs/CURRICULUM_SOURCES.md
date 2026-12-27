# Bestandsaufnahme & Verifizierte Primärquellen

Dokumentation der strukturierten Analyse des bestehenden Curriculums (`agentic-ai-mastery`) sowie des vollständigen Quellenkatalogs für alle 19 Module im Transformation-Manager-Track (Tech-Klartext & Dev-Dialog ohne Programmieren).

---

## 1. Bestandsaufnahme (Transformation-Manager-Ausrichtung)

### Stärken des bestehenden Repos
- **Solider DAG-Lehrplan:** 19 hierarchische Module (Tier 0–5), strikt top-down validiert (`scripts/verify-data.ts`).
- **Starke Didaktik:** Jedes Modul bietet Plain-Language-Erklärungen, Alltagsanalogien, 4-Säulen-Frameworks, Worked Examples, Anti-Patterns, 2 Diagnostic Drills, Praxisaufgaben mit KI-Coach-Rubrik, Sokratischen Mastery-Check und FIRe-Spaced-Repetition.
- **Visualisierung & Interaktion:** 19 eigene Light/Dark-SVG-Diagramme (`src/components/diagrams/*`), 19 interaktive Mini-Labs/Spiele (`src/components/labs/*`) und 57 Glossarbegriffe.
- **Produktionsreifes Backend:** Express 5, Cloud Firestore (`mastery-hub-db`) + lokaler JSON-Fallback, Firebase Auth / Google OAuth SSO, Gemini REST Client (`server/gemini.ts`), Deployment auf Google Cloud Run.

### Geschlossene Lücken für nicht-programmierende Transformation Manager
1. **Kein Coding-Zwang, dafür echte Tech-Literacy:** Statt Python-/TypeScript-Implementierungsaufgaben übersetzt Schritt 2 (`2. Tech-Klartext & Dev-Dialog`) in jedem Modul 3–4 echte Entwickler-/Anbieter-Begriffe in Klartext plus Business-Impact.
2. **Kompakte, lesbare Architektur-Blueprints:** Pro Modul zeigt ein kurzer, kommentierter JSON-Konfigurationsausschnitt (10–24 Zeilen, nur lesen — kein Coden!), was Entwickler tatsächlich konfigurieren (z. B. MCP-Rechte, FinOps-Routing, Agent-Stop-Rules, A2A-Handoff, EU-AI-Act-Manifest).
3. **Meeting-Fragen & interaktiver Dev-Dialog:** 57 konkrete Rückfragen fürs Tech-/Vendor-Meeting (Gute Antwort vs. Red Flag) und 57 interaktive Risiko-Check-Szenarien schulen Urteilskraft auf Augenhöhe mit Tech, CISO, Betriebsrat und CFO.
4. **Verifizierte Primärquellen & 2026-Begriffe:** Alle eindeutigen ArXiv-/Standard-/Doku-Quellen sind pro Modul verlinkt und über `⌘K` durchsuchbar; das Glossar deckt u. a. `pass@k` vs. `pass^k`, `Agent Memory`, `Context Rot & Compaction`, `Non-Human Identity (NHI)`, `Dual-LLM-Quarantäne (CaMeL)`, `Computer Use`, `LLM-Gateway`, `Batch-API` und `Agentic Coding` ab.
5. **Editorial-Lehrbuch-Design:** Klare typografische Hierarchie (`Newsreader` + `Inter` + `JetBrains Mono`), ruhige Warm-Paper-/Graphite-Oberflächen, Syntax-Hervorhebung (`highlight.js`) und kompakte Tier-Fortschrittsansicht im Start-Hero.

---

## 2. Verifizierter Primärquellen-Katalog nach Tier

### Tier 0 · Grundlagen ohne Vorwissen (`B1`–`B4`)
- **B1 — Klassische Software vs. KI**
  - [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017)
  - [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (Brown et al., 2020)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024)
- **B2 — Wie ein LLM tickt (Tokens, Kontext, Temperatur)**
  - [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017)
  - [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172) (Liu et al., 2023)
  - [Gemini API Documentation](https://ai.google.dev/gemini-api/docs) (Google AI for Developers)
- **B3 — Daten, JSON & APIs**
  - [OpenAPI Specification v3.2.1](https://spec.openapis.org/oas/v3.2.1.html) (OpenAPI Initiative, 2026)
  - [Gemini API Structured Outputs](https://ai.google.dev/gemini-api/docs/structured-output) (Google AI for Developers)
  - [OpenAI Compatibility & REST Contracts](https://ai.google.dev/gemini-api/docs/openai) (Google AI for Developers)
- **B4 — Firmenwissen: Prompt vs. RAG vs. Fine-Tuning**
  - [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (Lewis et al., 2020)
  - [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) (Hu et al., 2021)
  - [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) (Anthropic, 2024)
  - [Hugging Face PEFT Documentation](https://huggingface.co/docs/peft/index) (Hugging Face)

### Tier 1 · Fundamente im Projekt (`F1`, `F3`, `F2`)
- **F1 — Fehlerketten (p^n) & LLM-Grenzen**
  - [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) (Wei et al., 2022)
  - [Self-Consistency Improves Chain of Thought Reasoning](https://arxiv.org/pdf/2203.11171) (Wang et al., 2022)
  - [Lost in the Middle](https://arxiv.org/abs/2307.03172) (Liu et al., 2023)
- **F3 — Kontext-Engineering, Daten-Readiness & Enterprise-RAG inkl. RBAC/ACLs**
  - [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (Lewis et al., 2020)
  - [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) (Anthropic, 2024)
  - [AI System Design Guide (OSS)](https://github.com/ombharatiya/ai-system-design-guide/blob/main/README.md) (GitHub)
- **F2 — Task-Dekomposition & Strukturierte I/O-Kontrakte**
  - [Gemini API Structured Outputs](https://ai.google.dev/gemini-api/docs/structured-output) (Google AI for Developers)
  - [OpenAPI Specification v3.2.1](https://spec.openapis.org/oas/v3.2.1.html) (OpenAPI Initiative, 2026)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024)

### Tier 2 · Workflow & Value (`W1`, `W3`, `W2`)
- **W1 — Use-Case-Discovery & Build/Buy/Orchestrate**
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024)
  - [AI System Design (OSS)](https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md) (GitHub)
  - [A Reference Architecture for Integrating Agentic AI into Enterprise Software](https://arxiv.org/abs/2610.14818) (ArXiv, 2026)
- **W3 — Evaluations-Design (Evals) & Golden Datasets**
  - [Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) (Anthropic, 2026)
  - [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) (Zheng et al., 2023)
  - [Promptfoo OSS (MIT, Teil von OpenAI)](https://github.com/promptfoo/promptfoo) (GitHub, 2026)
  - [Language Models are Few-Shot Graders](https://arxiv.org/html/2502.13337v1) (ArXiv, 2025)
- **W2 — Human-AI-Workflow-Design (HITL/HOTL & Automation Bias)**
  - [Complacency and Bias in Human Use of Automation](https://pubmed.ncbi.nlm.nih.gov/21077562/) (Parasuraman & Manzey, 2010)
  - [Automation Bias, the Anchoring Effect, and Human-AI Decision-Making in High-Stakes Tasks](https://arxiv.org/abs/2603.11821) (Rosbach et al., 2026)
  - [EU AI Act Regulation (EU) 2024/1689 inkl. Digital Omnibus 2026](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)

### Tier 3–4 · Agenten, Governance & ROI (`A1`, `G2`, `A2`, `G1`, `A3`, `A4`)
- **A1 — Tool-Use, Enterprise-APIs & MCP**
  - [Model Context Protocol Specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) (MCP)
  - [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk) (GitHub)
  - [MCP Reference Servers](https://github.com/modelcontextprotocol/servers) (GitHub)
  - [Gemini API Function Calling & Tools](https://ai.google.dev/gemini-api/docs/tools) (Google AI for Developers)
- **G2 — Business Value, Unit Economics & ROI**
  - [Contextual Retrieval & Prompt Caching](https://www.anthropic.com/research/contextual-retrieval) (Anthropic, 2024/2026)
  - [AI System Design — Cost Estimation](https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md) (GitHub, 2026)
  - [Gemini Batch & Flex Inference](https://ai.google.dev/gemini-api/docs/openai) (Google AI for Developers, 2026)
- **A2 — Single-Agent Loops (ReAct), State & Stop-Rules**
  - [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) (Yao et al., 2022/2023)
  - [Google Agent Development Kit (ADK 2.0)](https://github.com/google/adk-python) (GitHub, 2026)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024)
- **G1 — AI-Governance, EU AI Act (Digital Omnibus 2026), DSGVO & Shadow AI**
  - [EU AI Act Regulation (EU) 2024/1689 inkl. Digital Omnibus 2026](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)
  - [DSGVO / GDPR Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (EUR-Lex)
  - [NIST AI Risk Management Framework (1.0 / AI 600-1 / 2.0 Draft)](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)
- **A3 — Multi-Agent Orchestrierung & Handoffs**
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024)
  - [Agent2Agent (A2A) Protocol v1.0.1](https://github.com/a2aproject/a2a) (Agentic AI Foundation / Linux Foundation, 2026)
  - [Google ADK 2.0 Multi-Agent](https://github.com/google/adk-python) (GitHub, 2026)
- **A4 — Production Readiness, Observability & Security**
  - [OWASP Top 10 for LLM Applications 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/) (OWASP, 2026)
  - [OWASP Top 10 for Agentic Applications 2026 (ASI01–ASI10)](https://genai.owasp.org/top-10-for-agentic-applications-2026/) (OWASP, 2026)
  - [OpenTelemetry GenAI Semantic Conventions (Development)](https://github.com/open-telemetry/semantic-conventions-genai) (OpenTelemetry, 2026)
  - [Defeating Prompt Injections by Design](https://arxiv.org/html/2503.18813v2) (Debenedetti et al., 2025)
  - [Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/abs/2506.08837) (Beurer-Kellner et al., 2025)

### Tier 5 · Transformation (`T1`, `T2`, `T3`)
- **T1 — AI Change Management & Adoption**
  - [Complacency and Bias in Human Use of Automation](https://pubmed.ncbi.nlm.nih.gov/21077562/) (Parasuraman & Manzey, 2010)
  - [NIST AI Risk Management Framework (1.0 / AI 600-1 / 2.0 Draft)](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)
  - [EU AI Act — Art. 4 AI Literacy (inkl. Digital Omnibus 2026)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)
- **T2 — AI Operating Model & Hub-and-Spoke CoE**
  - [NIST AI Risk Management Framework (1.0 / AI 600-1 / 2.0 Draft)](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)
  - [A Reference Architecture for Integrating Agentic AI into Enterprise Software](https://arxiv.org/abs/2610.14818) (ArXiv, 2026)
  - [OpenTelemetry GenAI & MCP Semantic Conventions](https://github.com/open-telemetry/semantic-conventions-genai) (OpenTelemetry, 2026)
- **T3 — 90-Tage Executive Transformation Capstone**
  - [Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) (Anthropic, 2026)
  - [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/) (OWASP, 2026)
  - [A Reference Architecture for Integrating Agentic AI into Enterprise Software](https://arxiv.org/abs/2610.14818) (ArXiv, 2026)
  - [NIST AI Risk Management Framework (1.0 / AI 600-1 / 2.0 Draft)](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)

---

## 3. Verifizierung der Tech-Klartext-Inhalte & Quellen
Alle 19 Module werden automatisiert durch `npm run verify:deepdives` (`scripts/verify-deepdives.ts`, Alias `npm run verify:code`) geprüft:
- **Vollständigkeit & Struktur:** Alle 19 `ModuleDeepDive`-Einträge, mindestens 3 `mustKnowTakeaways`, mindestens 3 `devTranslations` und exakt 3 `meetingQuestions` (Gute Antwort vs. Red Flag).
- **Kompakte Blueprints:** Alle 19 JSON-Konfigurationsausschnitte sind zwischen 5 und 32 Zeilen lang, enthalten mindestens 3 Klartext-Annotationen und bestehen `JSON.parse()`.
- **Dev-Dialog & Risiko-Check:** Alle 19 Module enthalten exakt 3 realistische Szenarien mit eindeutigen IDs und gültiger `bestOptionId` (57 Szenarien insgesamt).
- **Primärquellen-Integrität:** Mindestens 40 eindeutige `https://`-Primärquellen (mindestens 3 pro Modul).
