import type { CurriculumModule, ModuleId } from '../types.js';
import { TIER_0_MODULES } from './tier0.js';
import { TIER_1_MODULES } from './tier1.js';
import { TIER_2_MODULES } from './tier2.js';
import { TIER_3_4_MODULES } from './tier3_4.js';
import { TIER_5_MODULES } from './tier5.js';

export const MODULES: CurriculumModule[] = [
  ...TIER_0_MODULES,
  ...TIER_1_MODULES,
  ...TIER_2_MODULES,
  ...TIER_3_4_MODULES,
  ...TIER_5_MODULES,
];

export const MODULE_MAP: Record<ModuleId, CurriculumModule> = Object.fromEntries(
  MODULES.map((mod) => [mod.id, mod])
) as Record<ModuleId, CurriculumModule>;

export const TIER_META: Record<
  number,
  { title: string; badge: string; description: string }
> = {
  0: {
    title: 'Tier 0 · Grundlagen ohne Vorwissen',
    badge: 'Start bei 0',
    description: 'Ohne Code: Determinismus, Sprachmodelle, JSON/APIs und Firmenwissen verstehen.',
  },
  1: {
    title: 'Tier 1 · Fundamente im Projekt',
    badge: 'Projekt-Fundament',
    description: 'Fehlerketten (pⁿ), Daten-Readiness, Enterprise-RAG (RBAC) & I/O-Kontrakte.',
  },
  2: {
    title: 'Tier 2 · Workflow & Value',
    badge: 'Workflow & Evals',
    description: 'Bottleneck-Discovery, Evals mit Golden Datasets & sicheres HITL/HOTL-Design.',
  },
  3: {
    title: 'Tier 3 · Agenten & Value',
    badge: 'Agenten & CFO',
    description: 'Tool-Use/MCP, Single-Agent-Loops, Unit Economics & EU AI Act Governance.',
  },
  4: {
    title: 'Tier 4 · Orchestrierung & Production',
    badge: 'Production Ready',
    description: 'Multi-Agent-Patterns, Observability, Defense-in-Depth & Circuit Breaker.',
  },
  5: {
    title: 'Tier 5 · Transformation',
    badge: 'Executive Scale',
    description: 'Change Management, Hub-and-Spoke CoE & 90-Tage-Transformations-Capstone.',
  },
};
