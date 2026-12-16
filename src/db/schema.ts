import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  vector,
} from "drizzle-orm/pg-core";

/* ---------- Enums ---------- */

export const contentStatus = pgEnum("content_status", ["draft", "reviewed", "published"]);
export const lensKind = pgEnum("lens_kind", ["social", "economic", "technological", "historiography", "context"]);
export const ownerType = pgEnum("owner_type", [
  "artist",
  "patron",
  "collector",
  "dealer",
  "auction",
  "institution",
  "heir",
  "unknown",
]);
export const transferMethod = pgEnum("transfer_method", [
  "commission",
  "purchase",
  "gift",
  "bequest",
  "inheritance",
  "auction",
  "unknown",
]);
export const confidence = pgEnum("confidence", ["documented", "probable", "uncertain"]);
export const sourceType = pgEnum("source_type", ["book", "article", "museum_essay", "catalogue", "primary", "web"]);
export const sourceLicense = pgEnum("source_license", ["open", "public_domain", "licensed_excerpt", "citation_only"]);
export const hostRole = pgEnum("host_role", ["host", "editor", "reviewer"]);

/** Normalized region, 0 to 1 relative to the full image. */
export type Region = { x: number; y: number; w: number; h: number };

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

/* ---------- Artworks ---------- */

export const artworks = pgTable("artworks", {
  id: uuid("id").primaryKey().defaultRandom(),
  metObjectId: integer("met_object_id").notNull().unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  artistBioShort: text("artist_bio_short"),
  dateDisplay: text("date_display"),
  yearStart: integer("year_start"),
  yearEnd: integer("year_end"),
  medium: text("medium"),
  dimensions: text("dimensions"),
  culture: text("culture"),
  department: text("department"),
  creditLine: text("credit_line"),
  metUrl: text("met_url"),
  // Host-editable presentation fields
  hook: text("hook"),
  altText: text("alt_text"),
  featuredOn: date("featured_on"),
  // Image fields (section 2 of the build brief)
  width: integer("width"),
  height: integer("height"),
  aspectRatio: real("aspect_ratio"),
  dominantColor: text("dominant_color"),
  lqip: text("lqip"),
  imageThumb: text("image_thumb"),
  imageCard: text("image_card"),
  imageDisplay: text("image_display"),
  imageDisplayJpg: text("image_display_jpg"),
  imageZoom: text("image_zoom"),
  dziPath: text("dzi_path"),
  status: contentStatus("status").notNull().default("draft"),
  ...timestamps,
});

export const lessonDetails = pgTable(
  "lesson_details",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    artworkId: uuid("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    order: smallint("order").notNull(),
    region: jsonb("region").$type<Region>().notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    altText: text("alt_text"),
    citationIds: uuid("citation_ids").array().notNull().default(sql`'{}'::uuid[]`),
    status: contentStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [index("lesson_details_artwork_idx").on(t.artworkId, t.order)],
);

export const findChallenges = pgTable("find_challenges", {
  id: uuid("id").primaryKey().defaultRandom(),
  artworkId: uuid("artwork_id")
    .notNull()
    .references(() => artworks.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  region: jsonb("region").$type<Region>().notNull(),
  hintText: text("hint_text"),
  revealText: text("reveal_text"),
  status: contentStatus("status").notNull().default("draft"),
  ...timestamps,
});

export const quizQuestions = pgTable("quiz_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  artworkId: uuid("artwork_id")
    .notNull()
    .references(() => artworks.id, { onDelete: "cascade" }),
  lens: lensKind("lens"),
  question: text("question").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  correctIndex: smallint("correct_index").notNull(),
  explanation: text("explanation"),
  citationIds: uuid("citation_ids").array().notNull().default(sql`'{}'::uuid[]`),
  difficulty: smallint("difficulty").notNull().default(1),
  status: contentStatus("status").notNull().default("draft"),
  ...timestamps,
});

export const provenanceEntries = pgTable(
  "provenance_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    artworkId: uuid("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    order: smallint("order").notNull(),
    dateStart: integer("date_start"),
    dateEnd: integer("date_end"),
    dateDisplay: text("date_display"),
    ownerName: text("owner_name").notNull(),
    ownerType: ownerType("owner_type").notNull().default("unknown"),
    location: text("location"),
    transferMethod: transferMethod("transfer_method").notNull().default("unknown"),
    priceDisplay: text("price_display"),
    notes: text("notes"),
    sourceIds: uuid("source_ids").array().notNull().default(sql`'{}'::uuid[]`),
    confidence: confidence("confidence").notNull().default("uncertain"),
    status: contentStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [index("provenance_artwork_idx").on(t.artworkId, t.order)],
);

export const influences = pgTable("influences", {
  id: uuid("id").primaryKey().defaultRandom(),
  artworkId: uuid("artwork_id")
    .notNull()
    .references(() => artworks.id, { onDelete: "cascade" }),
  lens: lensKind("lens").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isInterpretation: boolean("is_interpretation").notNull().default(false),
  ah156Outcomes: text("ah156_outcomes").array().notNull().default(sql`'{}'::text[]`),
  theoryRefs: text("theory_refs").array().notNull().default(sql`'{}'::text[]`),
  citationIds: uuid("citation_ids").array().notNull().default(sql`'{}'::uuid[]`),
  status: contentStatus("status").notNull().default("draft"),
  ...timestamps,
});

/* ---------- Sources and retrieval ---------- */

export const sources = pgTable("sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: sourceType("type").notNull(),
  title: text("title").notNull(),
  authors: text("authors").array().notNull().default(sql`'{}'::text[]`),
  year: integer("year"),
  publisherOrJournal: text("publisher_or_journal"),
  volumeIssuePages: text("volume_issue_pages"),
  doi: text("doi"),
  url: text("url"),
  license: sourceLicense("license").notNull().default("citation_only"),
  storagePath: text("storage_path"),
  addedBy: uuid("added_by"),
  notes: text("notes"),
  ...timestamps,
});

export const sourceChunks = pgTable(
  "source_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    pageStart: integer("page_start"),
    pageEnd: integer("page_end"),
    text: text("text").notNull(),
    embedding: vector("embedding", { dimensions: 1024 }),
    tokenCount: integer("token_count"),
  },
  (t) => [
    uniqueIndex("source_chunks_source_idx").on(t.sourceId, t.chunkIndex),
    index("source_chunks_embedding_idx").using("hnsw", t.embedding.op("vector_cosine_ops")),
  ],
);

export const artworkSources = pgTable(
  "artwork_sources",
  {
    artworkId: uuid("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    relevanceNote: text("relevance_note"),
  },
  (t) => [primaryKey({ columns: [t.artworkId, t.sourceId] })],
);

export const ah156Concepts = pgTable("ah156_concepts", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  theorist: text("theorist"),
  summary: text("summary"),
  sourceId: uuid("source_id").references(() => sources.id, { onDelete: "set null" }),
  relatedOutcomes: text("related_outcomes").array().notNull().default(sql`'{}'::text[]`),
  ...timestamps,
});

/* ---------- Logs, quotas, history, roles ---------- */

export const chatLogs = pgTable("chat_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  artworkId: uuid("artwork_id").references(() => artworks.id, { onDelete: "set null" }),
  question: text("question").notNull(),
  answer: text("answer"),
  citedChunkIds: uuid("cited_chunk_ids").array().notNull().default(sql`'{}'::uuid[]`),
  confidence: text("confidence"),
  citationCheckPassed: boolean("citation_check_passed"),
  model: text("model"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Demo limit for "Ask the painting". Rows are counters keyed by a hashed identity, never raw IPs.
 * scope = 'visitor' (signed anonymous cookie), 'ip' (salted IP hash) or 'global' (whole site per day).
 * See lib/ask-quota.ts and the consume_ask_quota() function in the RLS migration.
 */
export const askQuota = pgTable(
  "ask_quota",
  {
    scope: text("scope").notNull(),
    keyHash: text("key_hash").notNull(),
    artworkId: uuid("artwork_id"),
    day: date("day").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [unique("ask_quota_key").on(t.scope, t.keyHash, t.artworkId, t.day).nullsNotDistinct()],
);

export const revisions = pgTable(
  "revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tableName: text("table_name").notNull(),
    rowId: uuid("row_id").notNull(),
    diff: jsonb("diff").notNull(),
    editorId: uuid("editor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("revisions_row_idx").on(t.tableName, t.rowId)],
);

export const profiles = pgTable("profiles", {
  userId: uuid("user_id").primaryKey(),
  role: hostRole("role").notNull().default("host"),
  displayName: text("display_name"),
  ...timestamps,
});
