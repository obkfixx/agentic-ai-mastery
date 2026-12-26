import { FlaskConical, Gamepad2, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { ComponentType } from 'react';
import type { LabId } from '../../../shared/types.ts';
import { ChunkErrorBoundary } from '../ChunkErrorBoundary.tsx';

const CodeOrAiLab = lazy(() => import('./CodeOrAiLab.tsx').then((m) => ({ default: m.CodeOrAiLab })));
const TokenTempLab = lazy(() => import('./TokenTempLab.tsx').then((m) => ({ default: m.TokenTempLab })));
const EmailJsonMapperLab = lazy(() =>
  import('./EmailJsonMapperLab.tsx').then((m) => ({ default: m.EmailJsonMapperLab }))
);
const KnowledgeCompassLab = lazy(() =>
  import('./KnowledgeCompassLab.tsx').then((m) => ({ default: m.KnowledgeCompassLab }))
);
const ErrorChainLab = lazy(() => import('./ErrorChainLab.tsx').then((m) => ({ default: m.ErrorChainLab })));
const RagAclGuardLab = lazy(() => import('./RagAclGuardLab.tsx').then((m) => ({ default: m.RagAclGuardLab })));
const IoContractLab = lazy(() => import('./IoContractLab.tsx').then((m) => ({ default: m.IoContractLab })));
const UseCaseTriageLab = lazy(() => import('./UseCaseTriageLab.tsx').then((m) => ({ default: m.UseCaseTriageLab })));
const EvalThresholdLab = lazy(() => import('./EvalThresholdLab.tsx').then((m) => ({ default: m.EvalThresholdLab })));
const AutomationBiasGame = lazy(() =>
  import('./AutomationBiasGame.tsx').then((m) => ({ default: m.AutomationBiasGame }))
);
const McpFirewallGame = lazy(() => import('./McpFirewallGame.tsx').then((m) => ({ default: m.McpFirewallGame })));
const CfoBusinessCaseLab = lazy(() =>
  import('./CfoBusinessCaseLab.tsx').then((m) => ({ default: m.CfoBusinessCaseLab }))
);
const AgentLoopSimLab = lazy(() => import('./AgentLoopSimLab.tsx').then((m) => ({ default: m.AgentLoopSimLab })));
const AiActTriageGame = lazy(() => import('./AiActTriageGame.tsx').then((m) => ({ default: m.AiActTriageGame })));
const MultiAgentArchitectLab = lazy(() =>
  import('./MultiAgentArchitectLab.tsx').then((m) => ({ default: m.MultiAgentArchitectLab }))
);
const PromptInjectionGame = lazy(() =>
  import('./PromptInjectionGame.tsx').then((m) => ({ default: m.PromptInjectionGame }))
);
const AdoptionChangeSimLab = lazy(() =>
  import('./AdoptionChangeSimLab.tsx').then((m) => ({ default: m.AdoptionChangeSimLab }))
);
const CoeAllocatorLab = lazy(() => import('./CoeAllocatorLab.tsx').then((m) => ({ default: m.CoeAllocatorLab })));
const CapstonePortfolioLab = lazy(() =>
  import('./CapstonePortfolioLab.tsx').then((m) => ({ default: m.CapstonePortfolioLab }))
);

const LAB_COMPONENTS: Record<LabId, ComponentType> = {
  'code-or-ai': CodeOrAiLab,
  'token-temp': TokenTempLab,
  'email-json': EmailJsonMapperLab,
  'knowledge-compass': KnowledgeCompassLab,
  'error-chain': ErrorChainLab,
  'rag-acl-guard': RagAclGuardLab,
  'io-contract-builder': IoContractLab,
  'use-case-triage': UseCaseTriageLab,
  'eval-threshold-sim': EvalThresholdLab,
  'automation-bias-game': AutomationBiasGame,
  'mcp-permission-firewall': McpFirewallGame,
  'cfo-roi': CfoBusinessCaseLab,
  'agent-loop-simulator': AgentLoopSimLab,
  'ai-act-triage-game': AiActTriageGame,
  'multi-agent-architect': MultiAgentArchitectLab,
  'prompt-injection-defender': PromptInjectionGame,
  'adoption-change-sim': AdoptionChangeSimLab,
  'coe-allocator': CoeAllocatorLab,
  'capstone-portfolio-sim': CapstonePortfolioLab,
};

type LabFlavor = 'game' | 'security' | 'sim' | 'lab';

const LAB_FLAVOR: Record<LabId, LabFlavor> = {
  'code-or-ai': 'game',
  'token-temp': 'lab',
  'email-json': 'lab',
  'knowledge-compass': 'lab',
  'error-chain': 'sim',
  'rag-acl-guard': 'security',
  'io-contract-builder': 'lab',
  'use-case-triage': 'game',
  'eval-threshold-sim': 'sim',
  'automation-bias-game': 'game',
  'mcp-permission-firewall': 'security',
  'cfo-roi': 'sim',
  'agent-loop-simulator': 'sim',
  'ai-act-triage-game': 'game',
  'multi-agent-architect': 'lab',
  'prompt-injection-defender': 'security',
  'adoption-change-sim': 'sim',
  'coe-allocator': 'lab',
  'capstone-portfolio-sim': 'game',
};

const FLAVOR_META: Record<LabFlavor, { label: string; Icon: ComponentType<{ className?: string }> }> = {
  game: { label: 'Entscheidungs-Spiel', Icon: Gamepad2 },
  security: { label: 'Security-Challenge', Icon: ShieldAlert },
  sim: { label: 'Live-Simulator', Icon: SlidersHorizontal },
  lab: { label: 'Interaktives Mini-Lab', Icon: FlaskConical },
};

interface MiniLabHostProps {
  labId: LabId;
  title: string;
}

export function MiniLabHost({ labId, title }: MiniLabHostProps) {
  const ActiveLab = LAB_COMPONENTS[labId];
  const { label, Icon } = FLAVOR_META[LAB_FLAVOR[labId]];

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              {label}
            </span>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
          </div>
        </div>
      </div>

      <ChunkErrorBoundary resetKey={labId} label={`Lab „${title}“`}>
        <Suspense
          fallback={
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center text-xs text-[var(--text-muted)]">
              Lade interaktives Lab…
            </div>
          }
        >
          <ActiveLab />
        </Suspense>
      </ChunkErrorBoundary>
    </section>
  );
}
