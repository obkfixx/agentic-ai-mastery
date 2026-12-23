import assert from 'node:assert/strict';
import { MODULES } from '../shared/curriculum/index.js';
import {
  ALL_PRIMARY_SOURCES,
  DEEP_DIVES_LIST,
  MODULE_DEEP_DIVES,
} from '../shared/curriculum/deepdives/index.js';

function main() {
  assert.equal(
    DEEP_DIVES_LIST.length,
    19,
    `Erwartet 19 ModuleDeepDive-Einträge, gefunden: ${DEEP_DIVES_LIST.length}`
  );

  let totalSourceLinks = 0;
  let totalTranslations = 0;
  let totalMeetingQuestions = 0;
  let totalScenarios = 0;
  let jsonBlueprints = 0;

  for (const mod of MODULES) {
    const dd = MODULE_DEEP_DIVES[mod.id];
    assert.ok(dd, `Fehlender Deep-Dive für Modul ${mod.id}`);

    // Architecture summary
    assert.ok(
      dd.architectureSummary.trim().length >= 80,
      `${mod.id}: architectureSummary zu kurz (${dd.architectureSummary.trim().length} Zeichen)`
    );

    // Must-know takeaways
    assert.ok(
      dd.mustKnowTakeaways.length >= 3,
      `${mod.id}: Mindestens 3 mustKnowTakeaways erforderlich`
    );
    for (const takeaway of dd.mustKnowTakeaways) {
      assert.ok(takeaway.trim().length >= 12, `${mod.id}: mustKnowTakeaway zu kurz`);
    }

    // Dev translations
    assert.ok(
      dd.devTranslations.length >= 3,
      `${mod.id}: Mindestens 3 devTranslations erforderlich`
    );
    for (const tr of dd.devTranslations) {
      assert.ok(tr.devSays.trim().length >= 3, `${mod.id}: devSays fehlt`);
      assert.ok(tr.plainMeaning.trim().length >= 10, `${mod.id}: plainMeaning zu kurz`);
      assert.ok(tr.businessImpact.trim().length >= 10, `${mod.id}: businessImpact zu kurz`);
      totalTranslations += 1;
    }

    // Compact read-only blueprint
    const lines = dd.blueprint.code.trimEnd().split('\n');
    assert.ok(
      lines.length >= 5 && lines.length <= 32,
      `${mod.id}: Blueprint muss zwischen 5 und 32 Zeilen haben (aktuell ${lines.length})`
    );
    assert.ok(
      dd.blueprint.annotations.length >= 3,
      `${mod.id}: Mindestens 3 Blueprint-Annotationen erforderlich`
    );
    for (const ann of dd.blueprint.annotations) {
      assert.ok(ann.label.trim().length >= 2, `${mod.id}: Annotations-Label leer`);
      assert.ok(ann.explanation.trim().length >= 10, `${mod.id}: Annotations-Erklärung zu kurz`);
    }
    if (dd.blueprint.format === 'json') {
      assert.doesNotThrow(
        () => JSON.parse(dd.blueprint.code),
        `${mod.id}: Blueprint ist kein gültiges JSON`
      );
      jsonBlueprints += 1;
    }

    // Meeting questions (exact 3)
    assert.equal(
      dd.meetingQuestions.length,
      3,
      `${mod.id}: Exakt 3 meetingQuestions erforderlich`
    );
    for (const q of dd.meetingQuestions) {
      assert.ok(q.question.trim().length >= 10, `${mod.id}: meetingQuestion zu kurz`);
      assert.ok(q.goodAnswer.trim().length >= 10, `${mod.id}: goodAnswer zu kurz`);
      assert.ok(q.redFlag.trim().length >= 10, `${mod.id}: redFlag zu kurz`);
      totalMeetingQuestions += 1;
    }

    // Interactive Dev-Dialog & Risiko-Check (exact 3 scenarios)
    assert.equal(
      dd.dialogueCheck.scenarios.length,
      3,
      `${mod.id}: Exakt 3 dialogueCheck-Szenarien erforderlich`
    );
    const seenScenarioIds = new Set<string>();
    for (const sc of dd.dialogueCheck.scenarios) {
      assert.ok(!seenScenarioIds.has(sc.id), `${mod.id}: Doppelte Szenario-ID ${sc.id}`);
      seenScenarioIds.add(sc.id);
      assert.ok(sc.speakerRole.trim().length >= 3, `${mod.id}: speakerRole fehlt`);
      assert.ok(sc.statement.trim().length >= 15, `${mod.id}: statement zu kurz`);
      assert.equal(sc.options.length, 3, `${mod.id} ${sc.id}: Exakt 3 Optionen erforderlich`);
      const optIds = new Set(sc.options.map((o) => o.id));
      assert.equal(optIds.size, 3, `${mod.id} ${sc.id}: Eindeutige Options-IDs erforderlich`);
      assert.ok(
        optIds.has(sc.bestOptionId),
        `${mod.id} ${sc.id}: bestOptionId (${sc.bestOptionId}) fehlt in Optionen`
      );
      for (const opt of sc.options) {
        assert.ok(opt.label.trim().length >= 8, `${mod.id} ${sc.id}: Options-Label zu kurz`);
        assert.ok(opt.rationale.trim().length >= 10, `${mod.id} ${sc.id}: rationale zu kurz`);
      }
      totalScenarios += 1;
    }

    // Verified primary sources
    assert.ok(
      dd.primarySources.length >= 3,
      `${mod.id}: Mindestens 3 Primärquellen erforderlich, gefunden: ${dd.primarySources.length}`
    );
    for (const src of dd.primarySources) {
      assert.ok(
        src.url.startsWith('https://'),
        `${mod.id}: Primärquelle ${src.id} muss mit https:// starten (${src.url})`
      );
      assert.ok(src.title.trim().length > 3, `${mod.id}: Quellentitel fehlt`);
      assert.ok(src.keyTakeaway.trim().length > 10, `${mod.id}: keyTakeaway fehlt`);
      totalSourceLinks += 1;
    }
  }

  assert.ok(
    ALL_PRIMARY_SOURCES.length >= 40,
    `Erwartet mindestens 40 eindeutige Primärquellen, gefunden: ${ALL_PRIMARY_SOURCES.length}`
  );

  console.log(
    `[verify-deepdives] OK: 19/19 Deep-Dives, ${ALL_PRIMARY_SOURCES.length} eindeutige Primärquellen (${totalSourceLinks} Referenzen), ${jsonBlueprints}/19 valide JSON-Blueprints, ${totalTranslations} Dev-Übersetzungen, ${totalMeetingQuestions} Meeting-Fragen, ${totalScenarios} Dev-Dialog-Szenarien.`
  );
}

main();
