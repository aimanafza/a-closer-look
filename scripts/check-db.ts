/**
 * Read-mostly health check for the database: tables, RLS, grants, buckets and the Ask quota.
 * Run: npx tsx scripts/check-db.ts   (uses DATABASE_URL from .env.local; cleans up its own test rows)
 */
import { config } from "dotenv";
import postgres from "postgres";
import { randomUUID } from "node:crypto";

config({ path: ".env.local", quiet: true });
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1, onnotice: () => {} });
let failed = 0;
const ok = (label: string, pass: boolean, extra = "") => {
  if (!pass) failed++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${extra ? `  (${extra})` : ""}`);
};

async function asRole<T>(role: string, fn: (tx: postgres.TransactionSql) => Promise<T>) {
  return sql.begin(async (tx) => {
    await tx.unsafe(`set local role ${role}`);
    return fn(tx);
  }) as Promise<T>;
}

async function main() {
  const migrations = await sql`select count(*)::int as n from drizzle.__drizzle_migrations`;
  ok("both migrations applied", migrations[0].n === 2, `${migrations[0].n} recorded`);

  const tables = await sql`select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' order by 1`;
  ok("14 tables in public", tables.length === 14, tables.map((t) => t.relname).join(", "));
  const noRls = tables.filter((t) => !t.relrowsecurity).map((t) => t.relname);
  ok("RLS on every table", noRls.length === 0, noRls.join(", "));

  const ext = await sql`select 1 from pg_extension where extname = 'vector'`;
  ok("pgvector installed", ext.length === 1);

  const buckets = await sql`select id, public from storage.buckets where id in ('artworks','sources') order by id`;
  ok("buckets: artworks public, sources private",
    buckets.length === 2 && buckets[0].public === true && buckets[1].public === false);

  // Anonymous learners: can read published content, cannot write or read private tables.
  const anonRead = await asRole("anon", (tx) => tx`select count(*)::int as n from artworks`);
  ok("anon can read artworks", typeof anonRead[0].n === "number");
  const tryFail = async (role: string, q: string) => {
    try { await asRole(role, (tx) => tx.unsafe(q)); return false; } catch { return true; }
  };
  ok("anon cannot insert artworks", await tryFail("anon",
    `insert into artworks (met_object_id, slug, title, artist) values (-1, 'x', 'x', 'x')`));
  ok("anon cannot read source_chunks", await tryFail("anon", `select * from source_chunks limit 1`));
  ok("anon cannot read ask_quota", await tryFail("anon", `select * from ask_quota limit 1`));
  ok("anon cannot call consume_ask_quota", await tryFail("anon",
    `select * from consume_ask_quota('a','b','${randomUUID()}',3,15,300)`));
  ok("signed-in non-host cannot insert artworks", await tryFail("authenticated",
    `insert into artworks (met_object_id, slug, title, artist) values (-1, 'x', 'x', 'x')`));

  // Ask quota: 3 per painting per visitor, refunds work, limits don't move counters when refused.
  const art = randomUUID();
  const visitor = `test-${randomUUID()}`;
  const ip = `test-${randomUUID()}`;
  const results: { allowed: boolean; reason: string | null }[] = [];
  for (let i = 0; i < 4; i++) {
    const [r] = await asRole("service_role", (tx) =>
      tx`select * from consume_ask_quota(${visitor}, ${ip}, ${art}, 3, 15, 1000000)`);
    results.push(r as { allowed: boolean; reason: string | null });
  }
  ok("visitor gets 3 questions, 4th refused",
    results.slice(0, 3).every((r) => r.allowed) && !results[3].allowed && results[3].reason === "visitor",
    results.map((r) => (r.allowed ? "yes" : r.reason)).join(" "));

  await asRole("service_role", (tx) => tx`select refund_ask_quota(${visitor}, ${ip}, ${art})`);
  const [again] = await asRole("service_role", (tx) =>
    tx`select * from consume_ask_quota(${visitor}, ${ip}, ${art}, 3, 15, 1000000)`);
  ok("refund gives one question back", (again as { allowed: boolean }).allowed === true);

  const other = randomUUID();
  const [otherPainting] = await asRole("service_role", (tx) =>
    tx`select * from consume_ask_quota(${visitor}, ${ip}, ${other}, 3, 15, 1000000)`);
  ok("limit is per painting", (otherPainting as { allowed: boolean }).allowed === true);

  const ip2 = `test-${randomUUID()}`;
  const ipResults: boolean[] = [];
  for (let i = 0; i < 3; i++) {
    const [r] = await asRole("service_role", (tx) =>
      tx`select * from consume_ask_quota(${`test-${randomUUID()}`}, ${ip2}, ${art}, 3, 2, 1000000)`);
    ipResults.push((r as { allowed: boolean }).allowed);
  }
  ok("IP cap applies across visitors", ipResults.join() === "true,true,false", ipResults.join(" "));

  // Clean up test rows; undo the global counter increments made above.
  // Allowed calls above: 3 + 1 (after refund) + 1 (other painting) + 2 (IP test), minus 1 refund = 6.
  await sql`delete from ask_quota where key_hash like 'test-%'`;
  await sql`update ask_quota set count = greatest(0, count - 6)
    where scope = 'global' and day = (now() at time zone 'utc')::date`;

  console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
  await sql.end();
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error("Error:", e.message);
  await sql.end();
  process.exit(1);
});
