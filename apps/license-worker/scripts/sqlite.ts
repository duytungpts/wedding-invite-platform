import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { Db, Statement } from "../src/store.ts";

const MIGRATIONS = new URL("../migrations/", import.meta.url);

/** SQLite trên máy thay cho D1, để kiểm thử và chạy thử không cần Cloudflare. */
export function openLocalDb(file: string): Db {
  const db = new DatabaseSync(file);
  db.exec("pragma busy_timeout = 5000");
  const { user_version: done } = db.prepare("pragma user_version").get() as { user_version: number };
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
  files.slice(done).forEach((f, i) => db.exec(`begin; ${readFileSync(new URL(f, MIGRATIONS), "utf8")}; pragma user_version = ${done + i + 1}; commit;`));

  const change = (sql: string, values: (string | number | null)[]) => ({ meta: { changes: Number(db.prepare(sql).run(...values).changes) } });
  const queued = new WeakMap<Statement, () => ReturnType<typeof change>>();
  const statement = (sql: string, values: (string | number | null)[] = []): Statement => {
    const s: Statement = {
      bind: (...v) => statement(sql, v),
      first: async <T>() => (db.prepare(sql).get(...values) as T | undefined) ?? null,
      all: async <T>() => ({ results: db.prepare(sql).all(...values) as T[] }),
      run: async () => change(sql, values),
    };
    queued.set(s, () => change(sql, values));
    return s;
  };
  return {
    prepare: (sql) => statement(sql),
    batch: async (all) => {
      db.exec("begin immediate");
      try {
        const done = all.map((s) => queued.get(s)!());
        db.exec("commit");
        return done;
      } catch (err) {
        db.exec("rollback");
        throw err;
      }
    },
  };
}
