/** Applies db/migrations to DATABASE_URL (from .env.local). Run: npm run db:migrate */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

config({ path: ".env.local", quiet: true });
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1, onnotice: () => {} });

migrate(drizzle(sql), { migrationsFolder: "db/migrations" })
  .then(async () => {
    console.log("Migrations applied");
    await sql.end();
  })
  .catch(async (e) => {
    console.error("Migration failed:", e.message, e.cause?.message ?? "");
    await sql.end();
    process.exit(1);
  });
