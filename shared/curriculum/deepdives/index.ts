import type { ModuleDeepDive, ModuleId, PrimarySource } from '../../types.js';
import { TIER_0_DEEP_DIVES } from './tier0.js';
import { TIER_1_DEEP_DIVES } from './tier1.js';
import { TIER_2_DEEP_DIVES } from './tier2.js';
import { TIER_3_4_DEEP_DIVES } from './tier3_4.js';
import { TIER_5_DEEP_DIVES } from './tier5.js';

export const DEEP_DIVES_LIST: ModuleDeepDive[] = [
  ...TIER_0_DEEP_DIVES,
  ...TIER_1_DEEP_DIVES,
  ...TIER_2_DEEP_DIVES,
  ...TIER_3_4_DEEP_DIVES,
  ...TIER_5_DEEP_DIVES,
];

export const MODULE_DEEP_DIVES: Record<ModuleId, ModuleDeepDive> = Object.fromEntries(
  DEEP_DIVES_LIST.map((entry) => [entry.moduleId, entry])
) as Record<ModuleId, ModuleDeepDive>;

export function getModuleDeepDive(moduleId: ModuleId): ModuleDeepDive {
  return MODULE_DEEP_DIVES[moduleId] ?? MODULE_DEEP_DIVES.B1;
}

export interface IndexedPrimarySource extends PrimarySource {
  moduleIds: ModuleId[];
}

export const ALL_PRIMARY_SOURCES: IndexedPrimarySource[] = (() => {
  const byUrl = new Map<string, IndexedPrimarySource>();
  for (const dd of DEEP_DIVES_LIST) {
    for (const src of dd.primarySources) {
      const existing = byUrl.get(src.url);
      if (existing) {
        if (!existing.moduleIds.includes(dd.moduleId)) {
          existing.moduleIds.push(dd.moduleId);
        }
      } else {
        byUrl.set(src.url, {
          ...src,
          moduleIds: [dd.moduleId],
        });
      }
    }
  }
  return Array.from(byUrl.values());
})();
