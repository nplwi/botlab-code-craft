import { describe, expect, it } from 'vitest';
import { ALL_LEVELS, getLevelsByLanguage } from '../index';
import { runJavaScriptSync } from '../../engines/jsEngine';
import { runC } from '../../engines/cEngine';
import initSqlJs from 'sql.js';
import path from 'node:path';

describe('BotLab: 32 Levels & Engines Verification', () => {
  it('contains exactly 32 playable levels (8 per language, 2 per tier)', () => {
    expect(ALL_LEVELS).toHaveLength(32);
    for (const lang of ['javascript', 'python', 'sql', 'c'] as const) {
      const list = getLevelsByLanguage(lang);
      expect(list).toHaveLength(8);
      for (const tier of [1, 2, 3, 4] as const) {
        expect(list.filter((l) => l.tier === tier)).toHaveLength(2);
      }
    }
  });

  it('passes all 8 JavaScript level solutions & catches infinite loops', () => {
    const jsLevels = getLevelsByLanguage('javascript');
    for (const lvl of jsLevels) {
      const res = runJavaScriptSync(lvl.solutionCode, lvl.items ?? []);
      const outcome = lvl.validate(res);
      expect(outcome.passed, `Level ${lvl.id} failed: ${outcome.feedback}`).toBe(true);
    }

    const infRes = runJavaScriptSync('while (true) {}', []);
    expect(infRes.success).toBe(false);
    expect(infRes.error).toContain('Batas putaran loop');
  });

  it('passes all 8 C level solutions & catches infinite loops', () => {
    const cLevels = getLevelsByLanguage('c');
    for (const lvl of cLevels) {
      const res = runC(lvl.solutionCode, lvl.items ?? [], lvl.grid?.start);
      const outcome = lvl.validate(res);
      expect(outcome.passed, `Level ${lvl.id} failed: ${outcome.feedback}`).toBe(true);
    }

    const infC = runC('int main() { while (1) {} return 0; }', []);
    expect(infC.success).toBe(false);
    expect(infC.error).toContain('Batas langkah eksekusi C');

    const cFeatures = runC(
      `int kuadrat(int x);
       int main() {
         const int a = 3, b = 4;
         int res = (a < b) ? kuadrat(b) : a;
         printf("%d", res);
         return 0;
       }
       int kuadrat(int x) { return x * x; }`,
      []
    );
    expect(cFeatures.success, cFeatures.error).toBe(true);
    expect(cFeatures.logs).toEqual(['16']);
  });

  it('passes all 8 SQL level solutions against sql.js', async () => {
    const SQL = await initSqlJs({
      locateFile: (file) => path.resolve(process.cwd(), 'public', file),
    });
    const sqlLevels = getLevelsByLanguage('sql');

    for (const lvl of sqlLevels) {
      const db = new SQL.Database();
      db.run(lvl.sqlSeed!.schemaSql);
      db.run(lvl.sqlSeed!.seedSql);
      const results = db.exec(lvl.solutionCode);
      const last = results[results.length - 1];
      const rows = last.values.map((vals) => {
        const obj: Record<string, unknown> = {};
        last.columns.forEach((col, i) => {
          obj[col] = vals[i];
        });
        return obj;
      });
      db.close();

      const outcome = lvl.validate({
        success: true,
        steps: [],
        logs: [],
        sqlColumns: last.columns,
        sqlRows: rows,
        executionMs: 1,
      });
      expect(outcome.passed, `Level ${lvl.id} failed: ${outcome.feedback}`).toBe(true);
    }
  });

  it('has valid metadata for all 8 Python levels', () => {
    const pyLevels = getLevelsByLanguage('python');
    for (const lvl of pyLevels) {
      expect(lvl.starterCode.length).toBeGreaterThan(10);
      expect(lvl.solutionCode.length).toBeGreaterThan(10);
      expect(lvl.hint.length).toBeGreaterThan(5);
    }
  });
});
