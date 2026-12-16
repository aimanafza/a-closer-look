import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Server-only direct connection (bypasses RLS). Use Supabase clients for user-scoped reads.
const client = postgres(process.env.DATABASE_URL ?? "", { prepare: false, max: 1 });
export const db = drizzle(client, { schema });
