import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import vm from 'node:vm';
import { MODULES } from '../shared/curriculum/index.js';
import {
  ALL_PRIMARY_SOURCES,
  DEEP_DIVES_LIST,
  MODULE_DEEP_DIVES,
} from '../shared/curriculum/deepdives/index.js';

const execFileAsync = promisify(execFile);

function runSandboxCases(
  code: string,
  testCases: Array<{ name: string; assertionCode: string; hint: string }>
): { passed: number; total: number; failures: string[] } {
  const failures: string[] = [];
  let passed = 0;

  for (const tc of testCases) {
    const context = vm.createContext({
      console: { log: () => {}, warn: () => {}, error: () => {} },
      Math,
      Date,
      JSON,
      Object,
      Array,
      Number,
      String,
      Boolean,
      Set,
      Map,
      RegExp,
      Error,
      TypeError,
      RangeError,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
    });
    try {
      const wrapped = `(function() {\n${code}\n;\n${tc.assertionCode}\n})()`;
      const res = vm.runInContext(wrapped, context, { timeout: 1000 });
      if (res === false) {
        failures.push(`${tc.name}: returned false`);
      } else {
        passed += 1;
      }
    } catch (err) {
      failures.push(`${tc.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { passed, total: testCases.length, failures };
}

async function main() {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aai-code-verify-'));
  const tsxBin = path.resolve(
    process.cwd(),
    process.platform === 'win32' ? 'node_modules/.bin/tsx.cmd' : 'node_modules/.bin/tsx'
  );

  try {
    // 1. Structural & Source URL checks
    assert.equal(
      DEEP_DIVES_LIST.length,
      19,
      `Erwartet 19 ModuleDeepDive-Einträge, gefunden: ${DEEP_DIVES_LIST.length}`
    );

    let totalSourceLinks = 0;
    let pyPassed = 0;
    let tsPassed = 0;
    let sandboxPassed = 0;
    let totalAssertions = 0;

    for (const mod of MODULES) {
      const dd = MODULE_DEEP_DIVES[mod.id];
      assert.ok(dd, `Fehlender Deep-Dive für Modul ${mod.id}`);
      assert.ok(
        dd.architectureSummary.trim().length >= 40,
        `${mod.id}: architectureSummary zu kurz`
      );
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

      // 2. Python & TypeScript examples
      assert.equal(dd.codeExamples.length, 2, `${mod.id}: Exakt 2 Code-Beispiele erwartet`);
      const pyEx = dd.codeExamples.find((c) => c.language === 'python');
      const tsEx = dd.codeExamples.find((c) => c.language === 'typescript');
      assert.ok(pyEx, `${mod.id}: Python-Beispiel fehlt`);
      assert.ok(tsEx, `${mod.id}: TypeScript-Beispiel fehlt`);

      const pyFile = path.join(tmpDir, `${mod.id}.py`);
      await fs.writeFile(pyFile, pyEx.code, 'utf8');
      const pyRes = await execFileAsync('python3', [pyFile], { timeout: 10_000 });
      assert.ok(
        pyRes.stdout.trim().length > 0,
        `${mod.id}: Python-Beispiel lieferte keine Konsolenausgabe`
      );
      pyPassed += 1;

      const tsFile = path.join(tmpDir, `${mod.id}.ts`);
      await fs.writeFile(tsFile, tsEx.code, 'utf8');
      const tsRes = await execFileAsync(tsxBin, [tsFile], { timeout: 15_000 });
      assert.ok(
        tsRes.stdout.trim().length > 0,
        `${mod.id}: TypeScript-Beispiel lieferte keine Konsolenausgabe`
      );
      tsPassed += 1;

      // 3. Sandbox validation: solution must pass 100%, starter must NOT pass all
      assert.ok(
        dd.sandbox.testCases.length >= 2,
        `${mod.id}: Sandbox braucht mindestens 2 Testfälle`
      );
      const solOutcome = runSandboxCases(dd.sandbox.solutionCode, dd.sandbox.testCases);
      assert.equal(
        solOutcome.passed,
        solOutcome.total,
        `${mod.id}: Sandbox-Musterlösung schlug fehl: ${solOutcome.failures.join(' | ')}`
      );
      const starterOutcome = runSandboxCases(dd.sandbox.starterCode, dd.sandbox.testCases);
      assert.ok(
        starterOutcome.passed < starterOutcome.total,
        `${mod.id}: Sandbox starterCode besteht bereits alle Tests — bitte echte Übungslücke einbauen`
      );
      sandboxPassed += 1;
      totalAssertions += solOutcome.total;
    }

    console.log(
      `[verify-code] OK: 19/19 Deep-Dives, ${ALL_PRIMARY_SOURCES.length} eindeutige Primärquellen (${totalSourceLinks} Modul-Referenzen), ${pyPassed}/19 Python-Skripte (python3), ${tsPassed}/19 TypeScript-Skripte (tsx), ${sandboxPassed}/19 Sandbox-Lösungen (${totalAssertions}/${totalAssertions} Assertions bestanden, alle 19 Starter offen).`
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[verify-code] FEHLER:', err);
  process.exit(1);
});
