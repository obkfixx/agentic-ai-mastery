import { FlaskConical } from 'lucide-react';
import type { LabId } from '../../../shared/types.ts';
import { CfoBusinessCaseLab } from './CfoBusinessCaseLab.tsx';
import { CodeOrAiLab } from './CodeOrAiLab.tsx';
import { EmailJsonMapperLab } from './EmailJsonMapperLab.tsx';
import { ErrorChainLab } from './ErrorChainLab.tsx';
import { KnowledgeCompassLab } from './KnowledgeCompassLab.tsx';
import { MultiAgentArchitectLab } from './MultiAgentArchitectLab.tsx';
import { TokenTempLab } from './TokenTempLab.tsx';

interface MiniLabHostProps {
  labId: LabId;
  title: string;
}

export function MiniLabHost({ labId, title }: MiniLabHostProps) {
  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Interaktives Mini-Lab
            </span>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
          </div>
        </div>
      </div>

      {labId === 'code-or-ai' && <CodeOrAiLab />}
      {labId === 'token-temp' && <TokenTempLab />}
      {labId === 'email-json' && <EmailJsonMapperLab />}
      {labId === 'knowledge-compass' && <KnowledgeCompassLab />}
      {labId === 'error-chain' && <ErrorChainLab />}
      {labId === 'multi-agent-architect' && <MultiAgentArchitectLab />}
      {labId === 'cfo-roi' && <CfoBusinessCaseLab />}
    </section>
  );
}
