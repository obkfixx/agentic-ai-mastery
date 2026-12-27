import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useNodesInitialized,
  useNodesState,
  useReactFlow,
  useUpdateNodeInternals,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  LayoutGrid,
  List,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { MODULES, MODULE_MAP, TIER_META } from '../../shared/curriculum/index.ts';
import {
  getDependents,
  getEffectiveMemory,
  getMasteryStats,
  getMissingPrerequisites,
  getModuleState,
  getModuleStatus,
  getNextZpdModule,
} from '../../shared/mastery.ts';
import type {
  CurriculumModule,
  MasteryStatus,
  ModuleId,
  TierNumber,
  UserProgressPayload,
} from '../../shared/types.ts';
import { resolveTheme, subscribeThemeChanges } from '../lib/theme.ts';
import { prefersReducedMotion } from '../lib/viewTransition.ts';

type FocusFilter = 'all' | 'zpd' | 'open' | 'review' | 'mastered';

interface SkillNodeData extends Record<string, unknown> {
  module: CurriculumModule;
  status: MasteryStatus;
  memoryStrength: number;
  isZpd: boolean;
  isSelected: boolean;
  dimmed: boolean;
}

type SkillFlowNode = Node<SkillNodeData, 'skillNode'>;

const STATUS_STYLE: Record<
  MasteryStatus,
  {
    label: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    Icon: typeof CheckCircle2;
  }
> = {
  mastered: {
    label: 'Mastered',
    border: 'var(--status-mastered)',
    badgeBg: 'var(--status-mastered-soft)',
    badgeText: 'var(--status-mastered)',
    Icon: CheckCircle2,
  },
  review: {
    label: 'Needs Review',
    border: 'var(--status-review)',
    badgeBg: 'var(--status-review-soft)',
    badgeText: 'var(--status-review)',
    Icon: RefreshCw,
  },
  open: {
    label: 'Offen',
    border: 'var(--status-open)',
    badgeBg: 'var(--status-open-soft)',
    badgeText: 'var(--status-open)',
    Icon: Unlock,
  },
  locked: {
    label: 'Locked',
    border: 'var(--border-subtle)',
    badgeBg: 'var(--status-locked-soft)',
    badgeText: 'var(--status-locked)',
    Icon: Lock,
  },
};

function SkillNodeCard({ data }: NodeProps<SkillFlowNode>) {
  const { module, status, memoryStrength, isZpd, isSelected, dimmed } = data;
  const cfg = STATUS_STYLE[status];
  const StatusIcon = cfg.Icon;

  return (
    <div
      className={`w-[235px] rounded-2xl border-2 bg-[var(--md-sys-color-surface-container-lowest)] px-3.5 py-2.5 text-left select-none transition-[opacity,border-color] duration-150 motion-reduce:transition-none ${
        dimmed ? 'opacity-30' : 'opacity-100'
      }`}
      style={{
        borderColor: isSelected ? 'var(--accent)' : cfg.border,
        boxShadow: isSelected
          ? '0 0 0 3px var(--accent-soft), var(--md-sys-elevation-2)'
          : isZpd
            ? '0 0 0 2px var(--accent), var(--md-sys-elevation-2)'
            : 'var(--md-sys-elevation-1)',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-[var(--border-strong)]"
      />

      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--text-primary)]">
            {module.id}
          </span>
          <span className="text-[10px] font-medium text-[var(--text-muted)]">
            Tier {module.tier}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{ backgroundColor: cfg.badgeBg, color: cfg.badgeText }}
        >
          <StatusIcon className="h-3 w-3" aria-hidden="true" />
          {cfg.label}
        </span>
      </div>

      <div className="mt-1.5 text-xs font-semibold leading-snug text-[var(--text-primary)] line-clamp-2">
        {module.shortTitle}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-1.5">
          {module.labId && (
            <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-medium text-[var(--accent)]">
              <FlaskConical className="h-2.5 w-2.5" aria-hidden="true" />
              Lab
            </span>
          )}
          {isZpd && (
            <span className="inline-flex items-center gap-1 rounded bg-[var(--accent)] px-1.5 py-0.5 font-semibold text-[var(--accent-fg)]">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              ZPD
            </span>
          )}
        </div>

        {(status === 'mastered' || status === 'review') && (
          <span className="font-mono tabular-nums text-[var(--text-muted)]">Mem {memoryStrength}%</span>
        )}
      </div>

      {(status === 'mastered' || status === 'review') && (
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full w-full origin-left rounded-full"
            style={{
              transform: `scaleX(${memoryStrength / 100})`,
              backgroundColor:
                status === 'mastered' ? 'var(--status-mastered)' : 'var(--status-review)',
            }}
          />
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-[var(--border-strong)]"
      />
    </div>
  );
}

const NODE_TYPES = {
  skillNode: SkillNodeCard,
};

const DEFAULT_NODE_WIDTH = 235;
const DEFAULT_NODE_HEIGHT = 112;
const ALL_MODULE_IDS = MODULES.map((m) => m.id);
const FIT_VIEW_OPTIONS = { padding: 0.14, includeHiddenNodes: true } as const;

interface ModuleMetaEntry {
  status: MasteryStatus;
  memoryStrength: number;
  isZpd: boolean;
}

function doesModuleMatchFilter(
  mod: CurriculumModule,
  meta: ModuleMetaEntry | undefined,
  focusFilter: FocusFilter,
  tierFilter: TierNumber | 'all'
): boolean {
  if (tierFilter !== 'all' && mod.tier !== tierFilter) return false;
  if (!meta) return true;
  if (focusFilter === 'all') return true;
  if (focusFilter === 'zpd') return meta.isZpd || meta.status === 'open' || meta.status === 'review';
  return meta.status === focusFilter;
}

function createSkillNode(
  mod: CurriculumModule,
  meta: ModuleMetaEntry,
  selectedModuleId: ModuleId,
  visible: boolean,
  prev?: SkillFlowNode
): SkillFlowNode {
  const isSelected = selectedModuleId === mod.id;
  const dimmed = !visible;
  if (
    prev &&
    prev.data.status === meta.status &&
    prev.data.memoryStrength === meta.memoryStrength &&
    prev.data.isZpd === meta.isZpd &&
    prev.data.isSelected === isSelected &&
    prev.data.dimmed === dimmed
  ) {
    return prev;
  }
  return {
    ...(prev ?? {}),
    id: mod.id,
    type: 'skillNode' as const,
    position: { x: mod.layout.x, y: mod.layout.y },
    initialWidth: DEFAULT_NODE_WIDTH,
    initialHeight: DEFAULT_NODE_HEIGHT,
    draggable: false,
    data: {
      module: mod,
      status: meta.status,
      memoryStrength: meta.memoryStrength,
      isZpd: meta.isZpd,
      isSelected,
      dimmed,
    },
  };
}

function GraphViewportController({
  trigger,
  userInteractedRef,
}: {
  trigger: number;
  userInteractedRef: RefObject<boolean>;
}) {
  const { fitView } = useReactFlow();
  const nodesInitialized = useNodesInitialized();
  const updateNodeInternals = useUpdateNodeInternals();
  const hasFittedAfterInitRef = useRef(false);

  // Recovery for Safari/WebKit or View Transition races where ResizeObserver misses mount tick
  useEffect(() => {
    if (nodesInitialized) return;
    const rafId = window.requestAnimationFrame(() => {
      updateNodeInternals(ALL_MODULE_IDS);
    });
    const t1 = window.setTimeout(() => {
      updateNodeInternals(ALL_MODULE_IDS);
    }, 140);
    const t2 = window.setTimeout(() => {
      updateNodeInternals(ALL_MODULE_IDS);
      if (!userInteractedRef.current && !hasFittedAfterInitRef.current) {
        void fitView({ padding: 0.14, duration: 0, includeHiddenNodes: true });
      }
    }, 360);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [nodesInitialized, updateNodeInternals, fitView, userInteractedRef]);

  // Fit accurately to actual container size once ResizeObserver has measured all nodes
  useEffect(() => {
    if (!nodesInitialized || hasFittedAfterInitRef.current || userInteractedRef.current) return;
    hasFittedAfterInitRef.current = true;
    const rafId = window.requestAnimationFrame(() => {
      void fitView({ padding: 0.14, duration: 0, includeHiddenNodes: true });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [nodesInitialized, fitView, userInteractedRef]);

  // Explicit "Ansicht einpassen" button
  useEffect(() => {
    if (trigger > 0) {
      void fitView({
        padding: 0.16,
        duration: prefersReducedMotion() ? 0 : 260,
        includeHiddenNodes: true,
      });
    }
  }, [fitView, trigger]);

  return null;
}

interface SkillGraphViewProps {
  progress: UserProgressPayload;
  selectedModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  onOpenLesson: (id: ModuleId) => void;
  onSimulateDecay: () => void;
  onResetSimulation: () => void;
  onOpenReview: () => void;
  onShowStarterBanner?: () => void;
}

export function SkillGraphView({
  progress,
  selectedModuleId,
  onSelectModule,
  onOpenLesson,
  onSimulateDecay,
  onResetSimulation,
  onOpenReview,
}: SkillGraphViewProps) {
  const [focusFilter, setFocusFilter] = useState<FocusFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierNumber | 'all'>('all');
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
  const [fitTrigger, setFitTrigger] = useState(0);
  const [renderedTheme, setRenderedTheme] = useState<'light' | 'dark'>(() => resolveTheme());
  const userInteractedRef = useRef(false);

  useEffect(() => {
    if (viewMode === 'graph') {
      userInteractedRef.current = false;
    }
  }, [viewMode]);

  useEffect(() => {
    setRenderedTheme(resolveTheme());
    return subscribeThemeChanges(() => {
      setRenderedTheme(resolveTheme());
    });
  }, []);

  const stats = useMemo(() => getMasteryStats(progress), [progress]);
  const zpdModuleId = useMemo(() => getNextZpdModule(progress), [progress]);

  const moduleMetaMap = useMemo(() => {
    const map = new Map<ModuleId, ModuleMetaEntry>();
    for (const m of MODULES) {
      const state = getModuleState(progress, m.id);
      const status = getModuleStatus(m.id, progress);
      const memoryStrength = getEffectiveMemory(state, progress.simulatedDaysOffset);
      map.set(m.id, {
        status,
        memoryStrength,
        isZpd: zpdModuleId === m.id,
      });
    }
    return map;
  }, [progress, zpdModuleId]);

  const matchesFilter = (mod: CurriculumModule): boolean =>
    doesModuleMatchFilter(mod, moduleMetaMap.get(mod.id), focusFilter, tierFilter);

  const [initialNodes] = useState<SkillFlowNode[]>(() =>
    MODULES.map((mod) => {
      const meta = moduleMetaMap.get(mod.id)!;
      return createSkillNode(
        mod,
        meta,
        selectedModuleId,
        doesModuleMatchFilter(mod, meta, focusFilter, tierFilter)
      );
    })
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<SkillFlowNode>(initialNodes);

  useEffect(() => {
    setNodes((prevNodes) => {
      const prevById = new Map<string, SkillFlowNode>();
      for (const n of prevNodes) prevById.set(n.id, n);
      let changed = prevNodes.length !== MODULES.length;
      const nextNodes = MODULES.map((mod, idx) => {
        const meta = moduleMetaMap.get(mod.id)!;
        const visible = doesModuleMatchFilter(mod, meta, focusFilter, tierFilter);
        const prev = prevById.get(mod.id);
        const next = createSkillNode(mod, meta, selectedModuleId, visible, prev);
        if (next !== prevNodes[idx]) changed = true;
        return next;
      });
      return changed ? nextNodes : prevNodes;
    });
  }, [moduleMetaMap, selectedModuleId, focusFilter, tierFilter, setNodes]);

  const edges: Edge[] = useMemo(() => {
    const reduce = prefersReducedMotion();
    const result: Edge[] = [];
    for (const mod of MODULES) {
      for (const prereq of mod.prerequisites) {
        const connectedToSelected =
          mod.id === selectedModuleId || prereq === selectedModuleId;
        const targetStatus = moduleMetaMap.get(mod.id)?.status ?? 'locked';
        const sourceStatus = moduleMetaMap.get(prereq)?.status ?? 'locked';
        const activePath =
          sourceStatus === 'mastered' && targetStatus !== 'locked';

        result.push({
          id: `${prereq}->${mod.id}`,
          source: prereq,
          target: mod.id,
          type: 'smoothstep',
          animated: connectedToSelected && !reduce,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color: connectedToSelected
              ? 'var(--accent)'
              : activePath
                ? 'var(--status-mastered)'
                : 'var(--border-strong)',
          },
          style: {
            strokeWidth: connectedToSelected ? 2.4 : 1.5,
            stroke: connectedToSelected
              ? 'var(--accent)'
              : activePath
                ? 'var(--status-mastered)'
                : 'var(--border-strong)',
            opacity:
              focusFilter === 'all' && tierFilter === 'all'
                ? 0.9
                : connectedToSelected
                  ? 1
                  : 0.3,
          },
        });
      }
    }
    return result;
  }, [selectedModuleId, moduleMetaMap, focusFilter, tierFilter]);

  const selectedModule = MODULE_MAP[selectedModuleId] ?? MODULE_MAP.B1;
  const selectedMeta = moduleMetaMap.get(selectedModule.id)!;
  const selectedCfg = STATUS_STYLE[selectedMeta.status];
  const SelectedIcon = selectedCfg.Icon;
  const missingPrereqs = getMissingPrerequisites(selectedModule.id, progress);
  const dependents = getDependents(selectedModule.id);

  const filteredModulesList = MODULES.filter(matchesFilter);

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="m3-card-elevated flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Status-Filter">
          {(
            [
              { id: 'all', label: `Alle (${stats.total})` },
              { id: 'zpd', label: 'Nächster Schritt (ZPD)' },
              { id: 'open', label: `Offen (${stats.open})` },
              { id: 'review', label: `Review (${stats.review})` },
              { id: 'mastered', label: `Mastered (${stats.mastered})` },
            ] as const
          ).map((f) => {
            const active = focusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFocusFilter(f.id)}
                aria-pressed={active}
                className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  active
                    ? 'border-transparent bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                    : 'border-[var(--md-sys-color-outline-variant)] bg-transparent text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Tier-Filter">
            <button
              type="button"
              onClick={() => setTierFilter('all')}
              aria-pressed={tierFilter === 'all'}
              className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                tierFilter === 'all'
                  ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]'
                  : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
              }`}
            >
              Alle
            </button>
            {([0, 1, 2, 3, 4, 5] as TierNumber[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTierFilter(t)}
                aria-pressed={tierFilter === t}
                className={`min-h-8 rounded-full px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  tierFilter === t
                    ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]'
                    : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
                }`}
              >
                T{t}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-[var(--md-sys-color-outline-variant)] hidden sm:block" />

          <div className="inline-flex rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              aria-pressed={viewMode === 'graph'}
              className={`inline-flex min-h-8 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'graph'
                  ? 'bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-1)]'
                  : 'text-[var(--md-sys-color-on-surface-variant)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Graph
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex min-h-8 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-1)]'
                  : 'text-[var(--md-sys-color-on-surface-variant)]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Liste
            </button>
          </div>
        </div>
      </div>

      {/* Main Graph + Sticky Inspector */}
      <div className="grid gap-5 lg:grid-cols-[1fr_360px] items-start">
        {/* Left: Graph Canvas or Accessible List */}
        {viewMode === 'graph' ? (
          <div className="lms-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-2.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span>
                Strikter Top-Down-DAG (Tier 0 → Tier 5) · Klicken zum Inspizieren, Doppelklick öffnet Lernstudio
              </span>
              <button
                type="button"
                onClick={() => setFitTrigger((c) => c + 1)}
                className="font-semibold text-[var(--md-sys-color-primary)] hover:underline"
              >
                Ansicht einpassen
              </button>
            </div>
            <div className="h-[440px] sm:h-[580px] lg:h-[680px] w-full">
              <ReactFlowProvider
                initialNodes={nodes}
                initialEdges={edges}
                initialWidth={860}
                initialHeight={680}
                initialMinZoom={0.3}
                initialMaxZoom={1.5}
                fitView
                initialFitViewOptions={FIT_VIEW_OPTIONS}
              >
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  nodeTypes={NODE_TYPES}
                  forceColorMode={renderedTheme}
                  onNodeClick={(_evt, node) => onSelectModule(node.id as ModuleId)}
                  onNodeDoubleClick={(_evt, node) => onOpenLesson(node.id as ModuleId)}
                  onMoveStart={(event) => {
                    if (event) userInteractedRef.current = true;
                  }}
                  fitView
                  fitViewOptions={FIT_VIEW_OPTIONS}
                  minZoom={0.3}
                  maxZoom={1.5}
                  nodesDraggable={false}
                  nodesConnectable={false}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background gap={28} size={1} color="var(--border-subtle)" style={{ opacity: 0.35 }} />
                  <Controls showInteractive={false} />
                  <MiniMap
                    className="hidden sm:block"
                    pannable
                    zoomable
                    nodeColor={(n) => {
                      const status = (n.data as SkillNodeData | undefined)?.status;
                      if (status === 'mastered') return renderedTheme === 'dark' ? '#86efac' : '#166534';
                      if (status === 'review') return renderedTheme === 'dark' ? '#fcd34d' : '#92400e';
                      if (status === 'open') return renderedTheme === 'dark' ? '#93c5fd' : '#1d4ed8';
                      return renderedTheme === 'dark' ? '#a69f92' : '#8c8578';
                    }}
                  />
                  <GraphViewportController
                    trigger={fitTrigger}
                    userInteractedRef={userInteractedRef}
                  />
                </ReactFlow>
              </ReactFlowProvider>
            </div>
          </div>
        ) : filteredModulesList.length === 0 ? (
          <div className="lms-card p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
              Keine Module entsprechen dem aktuellen Filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFocusFilter('all');
                setTierFilter('all');
              }}
              className="m3-btn-outlined text-xs"
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {([0, 1, 2, 3, 4, 5] as TierNumber[]).map((tierNum) => {
              const items = filteredModulesList.filter((m) => m.tier === tierNum);
              if (items.length === 0) return null;
              return (
                <section
                  key={tierNum}
                  aria-label={TIER_META[tierNum].title}
                  className="lms-card p-5 space-y-3"
                >
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      {TIER_META[tierNum].title}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {TIER_META[tierNum].description}
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {items.map((mod) => {
                      const meta = moduleMetaMap.get(mod.id)!;
                      const cfg = STATUS_STYLE[meta.status];
                      const Icon = cfg.Icon;
                      return (
                        <div
                          key={mod.id}
                          className={`rounded-xl border p-3.5 transition-colors ${
                            selectedModuleId === mod.id
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]/35'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectModule(mod.id)}
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--text-primary)] hover:text-[var(--accent)]"
                            >
                              <span>{mod.id}</span>
                              {meta.isZpd && (
                                <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-fg)]">
                                  ZPD
                                </span>
                              )}
                            </button>
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                              style={{ backgroundColor: cfg.badgeBg, color: cfg.badgeText }}
                            >
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              {cfg.label}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                            {mod.shortTitle}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                            {mod.subtitle}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {mod.prerequisites.length > 0
                                ? `← ${mod.prerequisites.join(', ')}`
                                : 'Wurzelknoten'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenLesson(mod.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                            >
                              Öffnen
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Right: Sticky Inspector + ZPD/FIRe Panel */}
        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--header-height)+1rem)]" aria-label="Modul-Inspektor und Lernsteuerung">
          {/* Selected Module Inspector */}
          <div className="lms-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-primary)]">
                  {selectedModule.id}
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Tier {selectedModule.tier}
                </span>
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: selectedCfg.badgeBg,
                  color: selectedCfg.badgeText,
                }}
              >
                <SelectedIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedCfg.label}
              </span>
            </div>

            <div>
              <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
                {selectedModule.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {selectedModule.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ca. {selectedModule.durationMinutes} Min.
              </span>
              {selectedModule.labTitle && (
                <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedModule.labTitle}
                </span>
              )}
            </div>

            {(selectedMeta.status === 'mastered' || selectedMeta.status === 'review') && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    FIRe-Erinnerungsstärke
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedMeta.memoryStrength}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full w-full origin-left rounded-full motion-safe:transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    style={{
                      transform: `scaleX(${selectedMeta.memoryStrength / 100})`,
                      backgroundColor:
                        selectedMeta.status === 'mastered'
                          ? 'var(--status-mastered)'
                          : 'var(--status-review)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Prerequisites */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Voraussetzungen
              </span>
              {selectedModule.prerequisites.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  Keine — idealer Wurzelknoten zum Starten bei 0.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedModule.prerequisites.map((pid) => {
                    const pStatus = moduleMetaMap.get(pid)?.status ?? 'locked';
                    const pMissing = missingPrereqs.includes(pid);
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onSelectModule(pid)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
                          pMissing
                            ? 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
                            : pStatus === 'mastered'
                              ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <span className="font-mono font-semibold">{pid}</span>
                        <span>{MODULE_MAP[pid]?.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Unlocks */}
            {dependents.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Schaltet frei
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {dependents.map((did) => (
                    <button
                      key={did}
                      type="button"
                      onClick={() => onSelectModule(did)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)]"
                    >
                      <span className="font-mono font-semibold">{did}</span>
                      <span>{MODULE_MAP[did]?.shortTitle}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenLesson(selectedModule.id)}
              className="m3-btn-filled w-full text-sm"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Im Lernstudio öffnen
            </button>
          </div>

          {/* ZPD & FIRe Control Card */}
          <div className="lms-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <Compass className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                ZPD &amp; FIRe-Steuerung
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {stats.percentComplete}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full w-full origin-left rounded-full bg-[var(--status-mastered)] motion-safe:transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ transform: `scaleX(${stats.percentComplete / 100})` }}
              />
            </div>

            {zpdModuleId && (
              <button
                type="button"
                onClick={() => onOpenLesson(zpdModuleId)}
                className="flex w-full items-center justify-between rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2 text-left text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]/80"
              >
                <span>
                  Nächster optimaler Knoten (ZPD):{' '}
                  <strong className="font-mono">{zpdModuleId}</strong> ·{' '}
                  {MODULE_MAP[zpdModuleId]?.shortTitle}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onSimulateDecay}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                +7 Tage Decay
              </button>
              {progress.simulatedDaysOffset > 0 && (
                <button
                  type="button"
                  onClick={onResetSimulation}
                  title="Decay-Zeitraffer zurücksetzen"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  +{progress.simulatedDaysOffset}T
                </button>
              )}
              {stats.review > 0 && (
                <button
                  type="button"
                  onClick={onOpenReview}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--status-review-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--status-review)]"
                >
                  {stats.review} Review starten
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
