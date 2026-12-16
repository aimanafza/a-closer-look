CREATE EXTENSION IF NOT EXISTS vector;
--> statement-breakpoint
CREATE TYPE "public"."confidence" AS ENUM('documented', 'probable', 'uncertain');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('draft', 'reviewed', 'published');--> statement-breakpoint
CREATE TYPE "public"."host_role" AS ENUM('host', 'editor', 'reviewer');--> statement-breakpoint
CREATE TYPE "public"."lens_kind" AS ENUM('social', 'economic', 'technological', 'historiography', 'context');--> statement-breakpoint
CREATE TYPE "public"."owner_type" AS ENUM('artist', 'patron', 'collector', 'dealer', 'auction', 'institution', 'heir', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."source_license" AS ENUM('open', 'public_domain', 'licensed_excerpt', 'citation_only');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('book', 'article', 'museum_essay', 'catalogue', 'primary', 'web');--> statement-breakpoint
CREATE TYPE "public"."transfer_method" AS ENUM('commission', 'purchase', 'gift', 'bequest', 'inheritance', 'auction', 'unknown');--> statement-breakpoint
CREATE TABLE "ah156_concepts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"title" text NOT NULL,
	"theorist" text,
	"summary" text,
	"source_id" uuid,
	"related_outcomes" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ah156_concepts_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "artwork_sources" (
	"artwork_id" uuid NOT NULL,
	"source_id" uuid NOT NULL,
	"relevance_note" text,
	CONSTRAINT "artwork_sources_artwork_id_source_id_pk" PRIMARY KEY("artwork_id","source_id")
);
--> statement-breakpoint
CREATE TABLE "artworks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"met_object_id" integer NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"artist" text NOT NULL,
	"artist_bio_short" text,
	"date_display" text,
	"year_start" integer,
	"year_end" integer,
	"medium" text,
	"dimensions" text,
	"culture" text,
	"department" text,
	"credit_line" text,
	"met_url" text,
	"hook" text,
	"alt_text" text,
	"featured_on" date,
	"width" integer,
	"height" integer,
	"aspect_ratio" real,
	"dominant_color" text,
	"lqip" text,
	"image_thumb" text,
	"image_card" text,
	"image_display" text,
	"image_display_jpg" text,
	"image_zoom" text,
	"dzi_path" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "artworks_met_object_id_unique" UNIQUE("met_object_id"),
	CONSTRAINT "artworks_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "ask_quota" (
	"scope" text NOT NULL,
	"key_hash" text NOT NULL,
	"artwork_id" uuid,
	"day" date NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ask_quota_key" UNIQUE NULLS NOT DISTINCT("scope","key_hash","artwork_id","day")
);
--> statement-breakpoint
CREATE TABLE "chat_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid,
	"question" text NOT NULL,
	"answer" text,
	"cited_chunk_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"confidence" text,
	"citation_check_passed" boolean,
	"model" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "find_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid NOT NULL,
	"prompt" text NOT NULL,
	"region" jsonb NOT NULL,
	"hint_text" text,
	"reveal_text" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "influences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid NOT NULL,
	"lens" "lens_kind" NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"is_interpretation" boolean DEFAULT false NOT NULL,
	"ah156_outcomes" text[] DEFAULT '{}'::text[] NOT NULL,
	"theory_refs" text[] DEFAULT '{}'::text[] NOT NULL,
	"citation_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_details" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid NOT NULL,
	"order" smallint NOT NULL,
	"region" jsonb NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"alt_text" text,
	"citation_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"role" "host_role" DEFAULT 'host' NOT NULL,
	"display_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provenance_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid NOT NULL,
	"order" smallint NOT NULL,
	"date_start" integer,
	"date_end" integer,
	"date_display" text,
	"owner_name" text NOT NULL,
	"owner_type" "owner_type" DEFAULT 'unknown' NOT NULL,
	"location" text,
	"transfer_method" "transfer_method" DEFAULT 'unknown' NOT NULL,
	"price_display" text,
	"notes" text,
	"source_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"confidence" "confidence" DEFAULT 'uncertain' NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artwork_id" uuid NOT NULL,
	"lens" "lens_kind",
	"question" text NOT NULL,
	"options" jsonb NOT NULL,
	"correct_index" smallint NOT NULL,
	"explanation" text,
	"citation_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"difficulty" smallint DEFAULT 1 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"table_name" text NOT NULL,
	"row_id" uuid NOT NULL,
	"diff" jsonb NOT NULL,
	"editor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "source_chunks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" uuid NOT NULL,
	"chunk_index" integer NOT NULL,
	"page_start" integer,
	"page_end" integer,
	"text" text NOT NULL,
	"embedding" vector(1024),
	"token_count" integer
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "source_type" NOT NULL,
	"title" text NOT NULL,
	"authors" text[] DEFAULT '{}'::text[] NOT NULL,
	"year" integer,
	"publisher_or_journal" text,
	"volume_issue_pages" text,
	"doi" text,
	"url" text,
	"license" "source_license" DEFAULT 'citation_only' NOT NULL,
	"storage_path" text,
	"added_by" uuid,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ah156_concepts" ADD CONSTRAINT "ah156_concepts_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artwork_sources" ADD CONSTRAINT "artwork_sources_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artwork_sources" ADD CONSTRAINT "artwork_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_logs" ADD CONSTRAINT "chat_logs_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "find_challenges" ADD CONSTRAINT "find_challenges_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influences" ADD CONSTRAINT "influences_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_details" ADD CONSTRAINT "lesson_details_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_entries" ADD CONSTRAINT "provenance_entries_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_chunks" ADD CONSTRAINT "source_chunks_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lesson_details_artwork_idx" ON "lesson_details" USING btree ("artwork_id","order");--> statement-breakpoint
CREATE INDEX "provenance_artwork_idx" ON "provenance_entries" USING btree ("artwork_id","order");--> statement-breakpoint
CREATE INDEX "revisions_row_idx" ON "revisions" USING btree ("table_name","row_id");--> statement-breakpoint
CREATE UNIQUE INDEX "source_chunks_source_idx" ON "source_chunks" USING btree ("source_id","chunk_index");--> statement-breakpoint
CREATE INDEX "source_chunks_embedding_idx" ON "source_chunks" USING hnsw ("embedding" vector_cosine_ops);