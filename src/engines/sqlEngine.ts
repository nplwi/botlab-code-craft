import initSqlJs, { type SqlJsStatic } from 'sql.js';
import type { EngineExecutionResult, SimulationStep, SqlSeedData } from '../types';

let sqlPromise: Promise<SqlJsStatic> | null = null;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: (file) => `./${file}`,
    }).catch(() =>
      // Fallback to CDN if local wasm isn't found (e.g. in test env)
      initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`,
      })
    );
  }
  return sqlPromise;
}

export async function runSql(
  query: string,
  seed: SqlSeedData
): Promise<EngineExecutionResult> {
  const start = performance.now();
  try {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        success: false,
        steps: [],
        logs: [],
        error: 'Kueri SQL masih kosong. Tulis perintah SELECT untuk mencari data!',
        executionMs: Math.round(performance.now() - start),
      };
    }

    const SQL = await getSqlJs();
    const db = new SQL.Database();
    try {
      db.run(seed.schemaSql);
      db.run(seed.seedSql);

      const results = db.exec(trimmed);
      if (results.length === 0) {
        return {
          success: true,
          steps: [],
          logs: ['Kueri berhasil dijalankan, 0 baris ditemukan.'],
          sqlColumns: [],
          sqlRows: [],
          executionMs: Math.round(performance.now() - start),
        };
      }

      const lastResult = results[results.length - 1];
      const columns = lastResult.columns;
      const rows = lastResult.values.map((vals) => {
        const obj: Record<string, unknown> = {};
        columns.forEach((col, i) => {
          obj[col] = vals[i];
        });
        return obj;
      });

      const steps: SimulationStep[] = rows.map((row, idx) => ({
        stepIndex: idx,
        action: 'query_row',
        targetIndex: idx,
        decision: 'ok',
        label: String(Object.values(row)[0] ?? `Baris ${idx + 1}`),
        note: columns.map((c) => `${c}: ${row[c]}`).join(' | '),
      }));

      return {
        success: true,
        steps,
        logs: [`Ditemukan ${rows.length} baris dari arsip.`],
        sqlColumns: columns,
        sqlRows: rows,
        executionMs: Math.round(performance.now() - start),
      };
    } finally {
      db.close();
    }
  } catch (err) {
    return {
      success: false,
      steps: [],
      logs: [],
      error: err instanceof Error ? err.message : String(err),
      executionMs: Math.round(performance.now() - start),
    };
  }
}
