# Bestandsaufnahme & Verifizierte Primärquellen

Dokumentation der strukturierten Analyse des bestehenden Curriculums (`agentic-ai-mastery`) sowie des vollständigen Quellenkatalogs für alle 19 Module im Dual-Track-Ausbau (Management + Engineering).

---

## 1. Bestandsaufnahme (Vorher → Nachher)

### Stärken des bestehenden Repos
- **Solider DAG-Lehrplan:** 19 hierarchische Module (Tier 0–5), strikt top-down validiert (`scripts/verify-data.ts`).
- **Starke Didaktik:** Jedes Modul hatte bereits Plain-Language-Erklärungen, Alltagsanalogien, 4-Säulen-Frameworks, Worked Examples, Anti-Patterns, 2 Diagnostic Drills, Praxisaufgaben mit KI-Coach-Rubrik, Sokratischen Mastery-Check und FIRe-Spaced-Repetition.
- **Visualisierung & Interaktion:** 19 eigene Light/Dark-SVG-Diagramme (`src/components/diagrams/*`), 19 interaktive Mini-Labs/Spiele (`src/components/labs/*`) und 47 Glossarbegriffe.
- **Produktionsreifes Backend:** Express 5, PostgreSQL + JSON-Fallback, Google OAuth SSO, Gemini REST Client (`server/gemini.ts`), Dockerfile für Railway / Cloud Run.

### Identifizierte Lücken (durch diesen Ausbau geschlossen)
1. **Kein kommentierter, lauffähiger Referenz-Code:** Bisher fehlten ausführbare Python- und TypeScript-Implementierungen zu den Architekturmustern (RAG/RRF/ACL, JSON Schema, ReAct-Loop, MCP Firewall, EU-AI-Act-Klassifikator, Circuit Breaker).
2. **Keine interaktive Code-Sandbox:** Lernende konnten Architektur-Logik nicht direkt im Browser ausführen und gegen automatisierte Tests prüfen.
3. **Keine verlinkten Primärquellen:** ArXiv-Papers, offizielle Spezifikationen (MCP, OpenAPI 3.1.1, OpenTelemetry GenAI, OWASP Top 10, EUR-Lex) und OSS-Repos waren bisher nicht pro Modul verknüpft und nicht über `⌘K` durchsuchbar.
4. **Visuelle Konsistenz & M3-Tiefe:** Keine Material-Design-3-Tonal-Surface-Hierarchie, keine Material-You-Akzentthemen-Wahl, kein semantischer `<progress>` Progress Ring, keine Syntax-Hervorhebung (`highlight.js`) und keine kompakte Tier-Fortschrittsansicht im Start-Hero.

---

## 2. Verifizierter Primärquellen-Katalog nach Tier

### Tier 0 · Grundlagen ohne Vorwissen (`B1`–`B4`)
- **B1 — Klassische Software vs. KI**
  - [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017)
  - [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (Brown et al., 2020)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic, 2024/2026)
- **B2 — Wie ein LLM tickt (Tokens, Kontext, Temperatur)**
  - [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017)
  - [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172) (Liu et al., 2023)
  - [Gemini API Documentation](https://ai.google.dev/gemini-api/docs) (Google AI for Developers)
- **B3 — Daten, JSON & APIs**
  - [OpenAPI Specification v3.1.1](https://spec.openapis.org/oas/v3.1.1.html) (OpenAPI Initiative)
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
  - [OpenAPI Specification v3.1.1](https://spec.openapis.org/oas/v3.1.1.html) (OpenAPI Initiative)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic)

### Tier 2 · Workflow & Value (`W1`, `W3`, `W2`)
- **W1 — Use-Case-Discovery & Build/Buy/Orchestrate**
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic)
  - [AI System Design (OSS)](https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md) (GitHub)
  - [A Reference Architecture for Integrating Agentic AI into Enterprise Systems](https://arxiv.org/pdf/2610.14818) (ArXiv, 2026)
- **W3 — Evaluations-Design (Evals) & Golden Datasets**
  - [Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) (Anthropic, 2026)
  - [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) (Zheng et al., 2023)
  - [Promptfoo OSS](https://github.com/promptfoo/promptfoo) (GitHub)
  - [Language Models are Few-Shot Graders](https://arxiv.org/html/2502.13337v1) (ArXiv, 2025)
- **W2 — Human-AI-Workflow-Design (HITL/HOTL & Automation Bias)**
  - [Complacency and Bias in Human Use of Automation](https://pubmed.ncbi.nlm.nih.gov/21077562/) (Parasuraman & Manzey, 2010)
  - [Automation Bias, the Anchoring Effect, and Human-AI Decision-Making](https://arxiv.org/html/2603.11821v2) (ArXiv, 2026)
  - [EU AI Act Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)

### Tier 3–4 · Agenten, Governance & ROI (`A1`, `G2`, `A2`, `G1`, `A3`, `A4`)
- **A1 — Tool-Use, Enterprise-APIs & MCP**
  - [Model Context Protocol Specification](https://modelcontextprotocol.io/specification/2025-11-25) (MCP)
  - [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk) (GitHub)
  - [MCP Reference Servers](https://github.com/modelcontextprotocol/servers) (GitHub)
  - [Gemini API Function Calling & Tools](https://ai.google.dev/gemini-api/docs/tools) (Google AI for Developers)
- **G2 — Business Value, Unit Economics & ROI**
  - [Contextual Retrieval & Prompt Caching](https://www.anthropic.com/research/contextual-retrieval) (Anthropic)
  - [AI System Design — Cost Estimation](https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md) (GitHub)
  - [Gemini Batch & Flex Inference](https://ai.google.dev/gemini-api/docs/openai) (Google AI for Developers)
- **A2 — Single-Agent Loops (ReAct), State & Stop-Rules**
  - [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) (Yao et al., 2022/2023)
  - [Google Agent Development Kit (ADK)](https://github.com/google/adk-python) (GitHub)
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic)
- **G1 — AI-Governance, EU AI Act, DSGVO & Shadow AI**
  - [EU AI Act Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)
  - [DSGVO / GDPR Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (EUR-Lex)
  - [NIST AI Risk Management Framework 1.0](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)
- **A3 — Multi-Agent Orchestrierung & Handoffs**
  - [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic)
  - [Agent2Agent (A2A) Protocol](https://github.com/a2aproject/a2a) (GitHub)
  - [Google ADK Multi-Agent](https://github.com/google/adk-python) (GitHub)
- **A4 — Production Readiness, Observability & Security**
  - [OWASP Top 10 for LLM & GenAI Applications](https://owasp.github.io/www-project-top-10-for-large-language-model-applications/) (OWASP)
  - [OpenTelemetry GenAI Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) (OpenTelemetry)
  - [Defeating Prompt Injections by Design](https://arxiv.org/html/2503.18813v2) (Debenedetti et al., 2025)
  - [Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/html/2506.08837v2) (Beurer-Kellner et al., 2025)

### Tier 5 · Transformation (`T1`, `T2`, `T3`)
- **T1 — AI Change Management & Adoption**
  - [Complacency and Bias in Human Use of Automation](https://pubmed.ncbi.nlm.nih.gov/21077562/) (Parasuraman & Manzey, 2010)
  - [NIST AIRC AI RMF 1.0](https://airc.nist.gov/airmf-resources/airmf/0-ai-rmf-1-0/) (NIST)
  - [EU AI Act — Art. 4 AI Literacy](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) (EUR-Lex)
- **T2 — AI Operating Model & Hub-and-Spoke CoE**
  - [NIST AI Risk Management Framework 1.0](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)
  - [Enterprise Agentic AI Reference Architecture](https://arxiv.org/pdf/2610.14818) (ArXiv, 2026)
  - [OpenTelemetry MCP Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/mcp/) (OpenTelemetry)
- **T3 — 90-Tage Executive Transformation Capstone**
  - [Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) (Anthropic, 2026)
  - [OWASP Top 10 for LLM & GenAI](https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/) (OWASP)
  - [Enterprise Agentic AI Reference Architecture](https://arxiv.org/pdf/2610.14818) (ArXiv, 2026)
  - [NIST AI Risk Management Framework 1.0](https://www.nist.gov/itl/ai-risk-management-framework) (NIST)

---

## 3. Verifizierung der Code-Beispiele & Sandboxes
Alle 19 Module werden automatisiert durch `npm run verify:code` (`scripts/verify-code-examples.ts`) geprüft:
- **Python 3.12 (Stdlib only):** Alle 19 Skripte laufen direkt mit `python3` ohne Drittpakete oder API-Keys.
- **TypeScript (Node 22, Stdlib only):** Alle 19 Skripte laufen direkt mit `tsx` ohne Drittpakete oder API-Keys.
- **Browser-Sandbox:** Alle 19 Musterlösungen bestehen 100 % ihrer Test-Assertions in einem isolierten Kontext; alle 19 Starter-Templates enthalten echte Übungslücken.
