# Agentic AI Orchestration & AI-gestützte Transformationsführung

Produktionsreife Full-Stack-Lernplattform für **Digital Project Manager** und **Transformation Manager** nach **„The Math Academy Way“** — deploy-ready für **Railway + PostgreSQL**.

---

## Überblick & Highlights

- **19 hierarchische Module in 6 Tiers (strikter Top-Down-DAG):**
  - **Tier 0 (Start bei 0 — ohne Code/Vorwissen):** `B1` Software vs. KI, `B2` LLM-Mechanik, `B3` Daten, JSON & APIs, `B4` Prompt vs. RAG vs. Fine-Tuning
  - **Tier 1 (Projekt-Fundamente):** `F1` Fehlerketten ($p^n$), `F3` Context Engineering & Enterprise-RAG inkl. RBAC/ACLs, `F2` Dekomposition & I/O-Kontrakte
  - **Tier 2 (Workflow & Value):** `W1` Discovery & Build/Buy/Orchestrate, `W3` Evals & Golden Datasets, `W2` Human-AI-Workflows (HITL/HOTL & Schutz vor Automation Bias)
  - **Tier 3–4 (Agenten, Governance & Production):** `A1` Tool-Use & MCP, `G2` Unit Economics & CFO-ROI, `A2` Single-Agent Loops & Stop-Rules, `G1` EU AI Act, DSGVO/Betriebsrat & Shadow AI, `A3` Multi-Agent Orchestrierungs-Patterns, `A4` Production Readiness, Guardrails & Circuit Breaker
  - **Tier 5 (Transformation):** `T1` Change Management & Peer-Champions, `T2` Hub-and-Spoke CoE & Enablement, `T3` 90-Tage Executive Transformation Capstone & 70/20/10-Portfolio
- **7 interaktive Mini-Labs direkt in den Lektionen:**
  1. **B1:** „Code oder KI?“-Schnelltrainer (5 Alltagsaufgaben mit Score & Sofort-Feedback)
  2. **B2:** Live Token- & Temperatur-Explorer (Subword-Chips + Wahrscheinlichkeitsbalken)
  3. **B3:** E-Mail → Digitaler Steckbrief (JSON) Mapper mit simulierter CRM-API
  4. **B4:** Prüfungs-Kompass (System-Prompt vs. RAG vs. Fine-Tuning)
  5. **F1:** Fehlerketten-Simulator ($p^n$ inkl. 3-Stufen-Risiko-Ampel)
  6. **A3:** Interaktiver Multi-Agent- & Workflow-Architekt (3 Enterprise-Fälle inkl. Anti-Pattern-Warnung)
  7. **G2:** CFO Business-Case- & Unit-Economics-Rechner (Monatshebel & Payback)
- **Didaktik nach „The Math Academy Way“:**
  - **3-stufiges Lernstudio:** (1) Verstehen & Mini-Lab mit Quick-Define-Chips, (2) 2 Diagnostic Drills + reale Praxis-Aufgabe mit Autosave, KI-Coach & Musterlösung, (3) Sokratischer Mastery-Check (Maieutik-Gegenfragen-Dialog mit Stop-Rules), ehrliche Checkliste & Mastery-Gate mit ZPD-Navigation.
  - **FIRe-Spaced-Repetition:** Meistern eines Aufbau-Moduls gibt beherrschten Voraussetzungen **+20 % Erinnerungskredit**. Inkl. **+7 Tage Decay-Simulation** und interaktiver **5-Minuten-Review-Session**.
  - **Durchsuchbares A–Z-Glossar:** 47 Begriffe mit einfacher Erklärung, Alltagsbild und direktem Modul-Sprung sowie globaler **`⌘K` / `Ctrl+K`-Schnellsuche**.
- **Gastmodus + PostgreSQL-Sync + KI-Coach & Sokratik-Tutor:**
  - Sofortiges Lernen im Browser (`localStorage`) inkl. automatischer Übernahme beim Registrieren/Anmelden (`crypto.scrypt` + HMAC-HttpOnly-Cookies), optionalem `APP_ACCESS_CODE` sowie JSON-Export/-Import.
  - `POST /api/coach/evaluate` und `POST /api/tutor/socratic` unterstützen `GEMINI_API_KEY`, `OPENAI_API_KEY` oder `ANTHROPIC_API_KEY` nativ via `fetch` — mit intelligentem lokalem Rubrik-/Sokratik-Fallback ohne API-Key.

---

## Lokale Entwicklung & Verifikation

Voraussetzung: **Node.js 22+**

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend (Express API): `http://localhost:3001`
- Ohne gesetzte `DATABASE_URL` speichert der Server automatisch in `./data/local-db.json`.

### Qualitätschecks ausführen

```bash
npm run typecheck      # TypeScript Client + Server prüfen
npm run verify:data    # 19 Module, 47 Glossarbegriffe, 7 Labs & DAG-Integrität prüfen
npm run build          # Client (dist/client) & Server (dist/server) bauen
npm run test:smoke     # E2E-Smoke-Test gegen den gebauten Produktions-Server
```

---

## Railway-Deployment in 3 Schritten (mit PostgreSQL & API-Keys)

1. **Projekt & PostgreSQL auf Railway anlegen**
   - Erstelle auf [railway.app](https://railway.app) ein neues Projekt via **Deploy from GitHub Repo** (`obkfixx/agentic-ai-mastery`).
   - Klicke auf **+ Create → Database → Add PostgreSQL**.
   - Railway erkennt automatisch `Dockerfile` und `railway.json` (inkl. Healthcheck `/api/health`).

2. **Umgebungsvariablen im App-Service verbinden**
   - Öffne in Railway die **Variables** deines App-Service:
     - `DATABASE_URL`: Per Reference auf den PostgreSQL-Service setzen (`${{Postgres.DATABASE_URL}}`). SSL wird für interne/externe Railway-URLs automatisch richtig erkannt; alle Tabellen (`users`, `user_progress`, `coach_reviews`) entstehen automatisch beim Serverstart.
     - `SESSION_SECRET`: Ein langes, zufälliges Secret setzen (mind. 32 Zeichen).
     - Optional `APP_ACCESS_CODE`: Wenn gesetzt, verlangt die Plattform beim ersten Öffnen diesen Team-Zugangscode.
     - Optional **KI-Coach API-Key** (genau einer reicht, Priorität: Gemini → OpenAI → Anthropic; ohne Key greift der lokale Rubrik-Coach):
       - `GEMINI_API_KEY` (optional `GEMINI_MODEL=gemini-3.5-flash-lite`)
       - `OPENAI_API_KEY` (optional `OPENAI_MODEL=gpt-4o-mini`)
       - `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL=claude-3-5-haiku-latest`)
     - Optional **Google / Gmail SSO (OAuth 2.0 + PKCE)**:
       - `GOOGLE_CLIENT_ID` und `GOOGLE_CLIENT_SECRET`
       - Optional `GOOGLE_ALLOWED_EMAILS` (kommagetrennte Liste, z. B. `du@gmail.com,@deinefirma.de`)

3. **Deployen & Live-Check prüfen**
   - Nach dem Build stellt Railway deine Public Domain bereit.
   - Prüfe `https://<deine-domain>.up.railway.app/api/health` → liefert `"status": "ok"`, `"storage": "postgres"` und den aktiven `coachProvider`.

---

## Google / Gmail SSO einrichten (4 Schritte)

1. Öffne die [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **APIs & Dienste → OAuth-Zustimmungsbildschirm** (*Extern* wählen, App-Name vergeben; im *Test*-Modus unter *Testnutzer* deine eigene Gmail-Adresse hinzufügen oder App veröffentlichen).
2. Unter **Anmeldedaten → + Anmeldedaten erstellen → OAuth-Client-ID** den Anwendungstyp **Webanwendung** wählen.
3. Unter **Autorisierte Weiterleitungs-URIs** exakt deine Railway-Callback-URL eintragen:
   - `https://<deine-domain>.up.railway.app/api/auth/google/callback`
4. Die erzeugten Werte in Railway bei deinem App-Service unter **Variables** als `GOOGLE_CLIENT_ID` und `GOOGLE_CLIENT_SECRET` speichern — ab dem Redeploy erscheint im Konto-Dialog der Button **„Mit Google / Gmail anmelden“**.

---

## Sicherheits-Schutzschichten (direkt auf Railway aktiv)

Die Plattform schützt sich serverseitig ohne zusätzliche Proxy-Infrastruktur:

- **Crawler- & Scanner-Schutz:** `robots.txt` (`Disallow: /`), `X-Robots-Tag: noindex, nofollow, noarchive` sowie direkte `403`-Sperre für KI-Scraper (`GPTBot`, `CCBot`, `Bytespider`, `ClaudeBot` u. a.) und Schwachstellen-Scanner (`/.env`, `/.git`, `/wp-login`, `/phpmyadmin`). Deaktivierbar via `BLOCK_BOTS=false`.
- **Geo-IP-Ländersperre (`geoip-country`):** Blockiert standardmäßig Anfragen aus `CN,IR,IQ,KP,RU,BY,SY` (`BLOCKED_COUNTRIES`). Mit `ALLOWED_COUNTRIES=DE,AT,CH` lässt sich der Zugang auf eine strikte Länder-Allowlist (z. B. nur DACH) einschränken; `BLOCKED_COUNTRIES=off` deaktiviert den Filter. `/api/health` und `/robots.txt` bleiben für Railway-Healthchecks immer erreichbar.
- **Rate-Limiting (`express-rate-limit`):** Begrenzt globale Anfragen (300/15 Min.), Code-/Login-Versuche (15/15 Min.) und KI-Coach-Aufrufe (25/15 Min.) je IP.
- **Harte Eingangs-Sperre bei `APP_ACCESS_CODE`:** Solange `APP_ACCESS_CODE` gesetzt ist (und `HARD_ACCESS_GATE` nicht auf `false` steht), liefert der Server ohne gültiges Cookie statt des Frontend-Bundles nur eine schlanke Passwort-Maske aus — Kursinhalte und JS-Assets bleiben komplett geschützt.
- **Privater Einzel-/Team-Modus (`ALLOW_REGISTRATION=false`, `ALLOWED_EMAILS` / `GOOGLE_ALLOWED_EMAILS`, `ALLOWED_COUNTRIES`):** Deaktiviert Selbstregistrierungen, minimiert unauthentifizierte API-Metadaten (`/api/health`, `/api/auth/me`), nutzt eine neutrale Zugangsseite („Privater Bereich“) und lädt alle Schriften lokal via `@fontsource` ohne Google-Fonts-CDN-Aufrufe.