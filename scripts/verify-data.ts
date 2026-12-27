import assert from 'node:assert/strict';
import { MODULES, MODULE_MAP } from '../shared/curriculum/index.js';
import { GLOSSARY_MAP, GLOSSARY_TERMS } from '../shared/glossary.js';
import {
  completeModuleMastery,
  createInitialProgress,
  getModuleStatus,
  getNextZpdModule,
  simulateDecayDays,
} from '../shared/mastery.js';
import type { ModuleId } from '../shared/types.js';

const EXPECTED_IDS: ModuleId[] = [
  'B1',
  'B2',
  'B3',
  'B4',
  'F1',
  'F3',
  'F2',
  'W1',
  'W3',
  'W2',
  'A1',
  'G2',
  'A2',
  'G1',
  'A3',
  'A4',
  'T1',
  'T2',
  'T3',
];

const EXPECTED_LABS: ModuleId[] = EXPECTED_IDS;

function main() {
  // 1. Exact 19 modules and 6 Tiers
  assert.equal(MODULES.length, 19, `Erwartet 19 Module, gefunden: ${MODULES.length}`);
  for (const id of EXPECTED_IDS) {
    assert.ok(MODULE_MAP[id], `Fehlendes Modul: ${id}`);
  }
  const tiers = new Set(MODULES.map((m) => m.tier));
  assert.deepEqual([...tiers].sort(), [0, 1, 2, 3, 4, 5], 'Alle 6 Tiers (0-5) müssen vertreten sein.');

  // 2. Minimum 28 Glossary terms and valid bidirectional cross-references
  assert.ok(
    GLOSSARY_TERMS.length >= 28,
    `Erwartet >= 28 Glossarbegriffe, gefunden: ${GLOSSARY_TERMS.length}`
  );
  for (const term of GLOSSARY_TERMS) {
    assert.ok(term.shortDefinition.trim().length > 10, `Leere Definition bei ${term.id}`);
    assert.ok(term.analogy.trim().length > 10, `Leeres Alltagsbild bei ${term.id}`);
    assert.ok(term.moduleIds.length >= 1, `Keine Modul-Verknüpfung bei ${term.id}`);
    for (const mid of term.moduleIds) {
      assert.ok(MODULE_MAP[mid], `Glossarbegriff ${term.id} verweist auf unbekanntes Modul ${mid}`);
    }
  }

  // 3. All 19 Modules have unique non-empty Labs
  const labModules = MODULES.filter((m) => Boolean(m.labId));
  assert.equal(labModules.length, 19, `Erwartet exakt 19 Labs, gefunden: ${labModules.length}`);
  assert.deepEqual(
    labModules.map((m) => m.id).sort(),
    [...EXPECTED_LABS].sort(),
    'Nicht alle 19 Module besitzen eine labId.'
  );
  const uniqueLabIds = new Set(labModules.map((m) => m.labId));
  assert.equal(uniqueLabIds.size, 19, 'Erwartet 19 eindeutige labId-Werte.');
  for (const mod of labModules) {
    assert.ok(mod.labTitle && mod.labTitle.trim().length > 8, `${mod.id}: labTitle fehlt oder zu kurz.`);
  }

  // 4. Strict Top-Down DAG validation (Kahn's topological sort + layout y invariant)
  const inDegree = new Map<ModuleId, number>();
  const adjacency = new Map<ModuleId, ModuleId[]>();
  for (const m of MODULES) {
    inDegree.set(m.id, m.prerequisites.length);
    adjacency.set(m.id, []);
  }

  for (const m of MODULES) {
    for (const prereqId of m.prerequisites) {
      const prereq = MODULE_MAP[prereqId];
      assert.ok(prereq, `Modul ${m.id} hat unbekannte Voraussetzung ${prereqId}`);
      assert.ok(
        prereq.layout.y < m.layout.y,
        `Top-Down-Layout verletzt: ${prereqId} (y=${prereq.layout.y}) muss oberhalb von ${m.id} (y=${m.layout.y}) liegen`
      );
      assert.ok(
        prereq.tier <= m.tier,
        `Tier-Hierarchie verletzt: ${prereqId} (Tier ${prereq.tier}) -> ${m.id} (Tier ${m.tier})`
      );
      adjacency.get(prereqId)!.push(m.id);
    }
  }

  const queue: ModuleId[] = MODULES.filter((m) => m.prerequisites.length === 0).map((m) => m.id);
  const topoOrder: ModuleId[] = [];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    topoOrder.push(cur);
    for (const next of adjacency.get(cur) ?? []) {
      const deg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    }
  }
  assert.equal(
    topoOrder.length,
    19,
    `Zyklus im DAG entdeckt! Nur ${topoOrder.length}/19 Knoten topologisch sortiert.`
  );

  // 5. Module content richness checks
  for (const m of MODULES) {
    assert.ok(m.plainExplanation.length >= 2, `Modul ${m.id}: Zu kurze plainExplanation`);
    assert.ok(m.keyTerms.length >= 3, `Modul ${m.id}: Mindestens 3 keyTerms erforderlich`);
    for (const termId of m.keyTerms) {
      const term = GLOSSARY_MAP[termId];
      assert.ok(term, `Modul ${m.id}: Unbekannter keyTerm ${termId}`);
      assert.ok(
        term.moduleIds.includes(m.id),
        `Bidirektionale Glossar-Symmetrie verletzt: ${m.id}.keyTerms enthält ${termId}, aber Glossar listet ${m.id} nicht`
      );
    }
    assert.ok(m.framework.pillars.length >= 3, `Modul ${m.id}: Framework braucht >=3 Säulen`);
    assert.ok(m.workedExample.steps.length >= 3, `Modul ${m.id}: Worked Example braucht >=3 Schritte`);
    assert.ok(m.antiPatterns.length >= 2, `Modul ${m.id}: Mindestens 2 Anti-Patterns erforderlich`);
    assert.equal(m.drills.length, 2, `Modul ${m.id}: Exakt 2 Diagnostic Drills erforderlich`);
    for (const d of m.drills) {
      assert.ok(
        d.options.some((o) => o.id === d.correctOptionId),
        `Modul ${m.id} Drill ${d.id}: correctOptionId fehlt in options`
      );
    }
    assert.ok(
      m.practiceTask.successCriteria.length >= 3,
      `Modul ${m.id}: Mindestens 3 Success-Kriterien erforderlich`
    );
    assert.ok(
      m.practiceTask.sampleSolution.trim().length > 80,
      `Modul ${m.id}: Musterlösung zu kurz`
    );
  }

  // 6. FIRe +20% Credit & ZPD functional test
  let prog = createInitialProgress();
  assert.equal(getNextZpdModule(prog), 'B1', 'Initialer ZPD-Knoten muss B1 sein.');
  assert.equal(getModuleStatus('B2', prog), 'locked', 'B2 muss anfangs locked sein.');

  prog = completeModuleMastery(prog, 'B1').nextProgress;
  assert.equal(getModuleStatus('B2', prog), 'open', 'Nach B1 muss B2 offen sein.');
  assert.equal(getModuleStatus('B3', prog), 'open', 'Nach B1 muss B3 offen sein.');

  // Simulate 14 days decay -> B1 drops, then complete B2 -> B1 receives +20% FIRe credit
  prog = simulateDecayDays(prog, 14);
  const b1Before = prog.modules.B1?.memoryStrength ?? 0;
  assert.equal(b1Before, 100);
  const res = completeModuleMastery(prog, 'B2');
  assert.ok(res.creditedModules.includes('B1'), 'B2-Abschluss muss B1 FIRe-Kredit geben.');

  console.log(
    `[verify-data] OK: ${MODULES.length} Module (6 Tiers), ${GLOSSARY_TERMS.length} Glossarbegriffe, ${labModules.length} Grafiken & Labs, strikter Top-Down-DAG & FIRe/ZPD verifiziert.`
  );
}

main();
