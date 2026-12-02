import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-vercel-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_explorable_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_explorable_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_pages_bespoke_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_bespoke_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___pages_v_explorable_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___pages_v_explorable_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___pages_v_bespoke_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___pages_v_bespoke_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_posts_explorable_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_posts_explorable_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_posts_bespoke_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_posts_bespoke_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___posts_v_explorable_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___posts_v_explorable_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___posts_v_bespoke_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___posts_v_bespoke_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_works_explorable_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_works_explorable_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_works_bespoke_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_works_bespoke_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___works_v_explorable_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___works_v_explorable_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___works_v_bespoke_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___works_v_bespoke_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_home_explorable_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_home_explorable_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum_home_bespoke_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum_home_bespoke_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___home_v_explorable_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___home_v_explorable_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TYPE "public"."enum___home_v_bespoke_v_width" AS ENUM('text', 'wide', 'full');
  CREATE TYPE "public"."enum___home_v_bespoke_v_theme" AS ENUM('default', 'inverted', 'neutral', 'brand');
  CREATE TABLE "pages_explorable" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_pages_explorable_width" DEFAULT 'wide',
  	"theme" "enum_pages_explorable_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_bespoke" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_pages_bespoke_width" DEFAULT 'wide',
  	"theme" "enum_pages_bespoke_theme" DEFAULT 'default',
  	"props" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "__pages_v_explorable_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___pages_v_explorable_v_width" DEFAULT 'wide',
  	"theme" "enum___pages_v_explorable_v_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__pages_v_bespoke_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___pages_v_bespoke_v_width" DEFAULT 'wide',
  	"theme" "enum___pages_v_bespoke_v_theme" DEFAULT 'default',
  	"props" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_explorable" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_posts_explorable_width" DEFAULT 'wide',
  	"theme" "enum_posts_explorable_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_bespoke" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_posts_bespoke_width" DEFAULT 'wide',
  	"theme" "enum_posts_bespoke_theme" DEFAULT 'default',
  	"props" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "__posts_v_explorable_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___posts_v_explorable_v_width" DEFAULT 'wide',
  	"theme" "enum___posts_v_explorable_v_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__posts_v_bespoke_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___posts_v_bespoke_v_width" DEFAULT 'wide',
  	"theme" "enum___posts_v_bespoke_v_theme" DEFAULT 'default',
  	"props" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "works_explorable" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_works_explorable_width" DEFAULT 'wide',
  	"theme" "enum_works_explorable_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "works_bespoke" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_works_bespoke_width" DEFAULT 'wide',
  	"theme" "enum_works_bespoke_theme" DEFAULT 'default',
  	"props" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "__works_v_explorable_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___works_v_explorable_v_width" DEFAULT 'wide',
  	"theme" "enum___works_v_explorable_v_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__works_v_bespoke_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___works_v_bespoke_v_width" DEFAULT 'wide',
  	"theme" "enum___works_v_bespoke_v_theme" DEFAULT 'default',
  	"props" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_explorable" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_home_explorable_width" DEFAULT 'wide',
  	"theme" "enum_home_explorable_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_bespoke" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum_home_bespoke_width" DEFAULT 'wide',
  	"theme" "enum_home_bespoke_theme" DEFAULT 'default',
  	"props" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "__home_v_explorable_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___home_v_explorable_v_width" DEFAULT 'wide',
  	"theme" "enum___home_v_explorable_v_theme" DEFAULT 'default',
  	"spec" jsonb DEFAULT '{"specVersion":1,"axes":{"x":{"label":"x","domain":[-3,3]},"y":{"label":"y","domain":[-3,3]},"z":{"label":"Height","domain":[-1.5,1.5]}},"params":[{"id":"amp","label":"Amplitude","min":0,"max":1.5,"value":1}],"layers":[{"type":"surface","id":"wave","label":"Wave","z":"amp * sin(x) * cos(y)"}]}'::jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__home_v_bespoke_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"figure" varchar,
  	"title" varchar,
  	"text_alternative" varchar,
  	"caption" varchar,
  	"data_source_label" varchar,
  	"data_source_href" varchar,
  	"width" "enum___home_v_bespoke_v_width" DEFAULT 'wide',
  	"theme" "enum___home_v_bespoke_v_theme" DEFAULT 'default',
  	"props" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_explorable" ADD CONSTRAINT "pages_explorable_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_bespoke" ADD CONSTRAINT "pages_bespoke_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_explorable_v" ADD CONSTRAINT "__pages_v_explorable_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_bespoke_v" ADD CONSTRAINT "__pages_v_bespoke_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_explorable" ADD CONSTRAINT "posts_explorable_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_bespoke" ADD CONSTRAINT "posts_bespoke_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__posts_v_explorable_v" ADD CONSTRAINT "__posts_v_explorable_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__posts_v_bespoke_v" ADD CONSTRAINT "__posts_v_bespoke_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "works_explorable" ADD CONSTRAINT "works_explorable_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "works_bespoke" ADD CONSTRAINT "works_bespoke_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__works_v_explorable_v" ADD CONSTRAINT "__works_v_explorable_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_works_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__works_v_bespoke_v" ADD CONSTRAINT "__works_v_bespoke_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_works_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_explorable" ADD CONSTRAINT "home_explorable_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_bespoke" ADD CONSTRAINT "home_bespoke_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__home_v_explorable_v" ADD CONSTRAINT "__home_v_explorable_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__home_v_bespoke_v" ADD CONSTRAINT "__home_v_bespoke_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_explorable_order_idx" ON "pages_explorable" USING btree ("_order");
  CREATE INDEX "pages_explorable_parent_id_idx" ON "pages_explorable" USING btree ("_parent_id");
  CREATE INDEX "pages_explorable_path_idx" ON "pages_explorable" USING btree ("_path");
  CREATE INDEX "pages_bespoke_order_idx" ON "pages_bespoke" USING btree ("_order");
  CREATE INDEX "pages_bespoke_parent_id_idx" ON "pages_bespoke" USING btree ("_parent_id");
  CREATE INDEX "pages_bespoke_path_idx" ON "pages_bespoke" USING btree ("_path");
  CREATE INDEX "__pages_v_explorable_v_order_idx" ON "__pages_v_explorable_v" USING btree ("_order");
  CREATE INDEX "__pages_v_explorable_v_parent_id_idx" ON "__pages_v_explorable_v" USING btree ("_parent_id");
  CREATE INDEX "__pages_v_explorable_v_path_idx" ON "__pages_v_explorable_v" USING btree ("_path");
  CREATE INDEX "__pages_v_bespoke_v_order_idx" ON "__pages_v_bespoke_v" USING btree ("_order");
  CREATE INDEX "__pages_v_bespoke_v_parent_id_idx" ON "__pages_v_bespoke_v" USING btree ("_parent_id");
  CREATE INDEX "__pages_v_bespoke_v_path_idx" ON "__pages_v_bespoke_v" USING btree ("_path");
  CREATE INDEX "posts_explorable_order_idx" ON "posts_explorable" USING btree ("_order");
  CREATE INDEX "posts_explorable_parent_id_idx" ON "posts_explorable" USING btree ("_parent_id");
  CREATE INDEX "posts_explorable_path_idx" ON "posts_explorable" USING btree ("_path");
  CREATE INDEX "posts_bespoke_order_idx" ON "posts_bespoke" USING btree ("_order");
  CREATE INDEX "posts_bespoke_parent_id_idx" ON "posts_bespoke" USING btree ("_parent_id");
  CREATE INDEX "posts_bespoke_path_idx" ON "posts_bespoke" USING btree ("_path");
  CREATE INDEX "__posts_v_explorable_v_order_idx" ON "__posts_v_explorable_v" USING btree ("_order");
  CREATE INDEX "__posts_v_explorable_v_parent_id_idx" ON "__posts_v_explorable_v" USING btree ("_parent_id");
  CREATE INDEX "__posts_v_explorable_v_path_idx" ON "__posts_v_explorable_v" USING btree ("_path");
  CREATE INDEX "__posts_v_bespoke_v_order_idx" ON "__posts_v_bespoke_v" USING btree ("_order");
  CREATE INDEX "__posts_v_bespoke_v_parent_id_idx" ON "__posts_v_bespoke_v" USING btree ("_parent_id");
  CREATE INDEX "__posts_v_bespoke_v_path_idx" ON "__posts_v_bespoke_v" USING btree ("_path");
  CREATE INDEX "works_explorable_order_idx" ON "works_explorable" USING btree ("_order");
  CREATE INDEX "works_explorable_parent_id_idx" ON "works_explorable" USING btree ("_parent_id");
  CREATE INDEX "works_explorable_path_idx" ON "works_explorable" USING btree ("_path");
  CREATE INDEX "works_bespoke_order_idx" ON "works_bespoke" USING btree ("_order");
  CREATE INDEX "works_bespoke_parent_id_idx" ON "works_bespoke" USING btree ("_parent_id");
  CREATE INDEX "works_bespoke_path_idx" ON "works_bespoke" USING btree ("_path");
  CREATE INDEX "__works_v_explorable_v_order_idx" ON "__works_v_explorable_v" USING btree ("_order");
  CREATE INDEX "__works_v_explorable_v_parent_id_idx" ON "__works_v_explorable_v" USING btree ("_parent_id");
  CREATE INDEX "__works_v_explorable_v_path_idx" ON "__works_v_explorable_v" USING btree ("_path");
  CREATE INDEX "__works_v_bespoke_v_order_idx" ON "__works_v_bespoke_v" USING btree ("_order");
  CREATE INDEX "__works_v_bespoke_v_parent_id_idx" ON "__works_v_bespoke_v" USING btree ("_parent_id");
  CREATE INDEX "__works_v_bespoke_v_path_idx" ON "__works_v_bespoke_v" USING btree ("_path");
  CREATE INDEX "home_explorable_order_idx" ON "home_explorable" USING btree ("_order");
  CREATE INDEX "home_explorable_parent_id_idx" ON "home_explorable" USING btree ("_parent_id");
  CREATE INDEX "home_explorable_path_idx" ON "home_explorable" USING btree ("_path");
  CREATE INDEX "home_bespoke_order_idx" ON "home_bespoke" USING btree ("_order");
  CREATE INDEX "home_bespoke_parent_id_idx" ON "home_bespoke" USING btree ("_parent_id");
  CREATE INDEX "home_bespoke_path_idx" ON "home_bespoke" USING btree ("_path");
  CREATE INDEX "__home_v_explorable_v_order_idx" ON "__home_v_explorable_v" USING btree ("_order");
  CREATE INDEX "__home_v_explorable_v_parent_id_idx" ON "__home_v_explorable_v" USING btree ("_parent_id");
  CREATE INDEX "__home_v_explorable_v_path_idx" ON "__home_v_explorable_v" USING btree ("_path");
  CREATE INDEX "__home_v_bespoke_v_order_idx" ON "__home_v_bespoke_v" USING btree ("_order");
  CREATE INDEX "__home_v_bespoke_v_parent_id_idx" ON "__home_v_bespoke_v" USING btree ("_parent_id");
  CREATE INDEX "__home_v_bespoke_v_path_idx" ON "__home_v_bespoke_v" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_explorable" CASCADE;
  DROP TABLE "pages_bespoke" CASCADE;
  DROP TABLE "__pages_v_explorable_v" CASCADE;
  DROP TABLE "__pages_v_bespoke_v" CASCADE;
  DROP TABLE "posts_explorable" CASCADE;
  DROP TABLE "posts_bespoke" CASCADE;
  DROP TABLE "__posts_v_explorable_v" CASCADE;
  DROP TABLE "__posts_v_bespoke_v" CASCADE;
  DROP TABLE "works_explorable" CASCADE;
  DROP TABLE "works_bespoke" CASCADE;
  DROP TABLE "__works_v_explorable_v" CASCADE;
  DROP TABLE "__works_v_bespoke_v" CASCADE;
  DROP TABLE "home_explorable" CASCADE;
  DROP TABLE "home_bespoke" CASCADE;
  DROP TABLE "__home_v_explorable_v" CASCADE;
  DROP TABLE "__home_v_bespoke_v" CASCADE;
  DROP TYPE "public"."enum_pages_explorable_width";
  DROP TYPE "public"."enum_pages_explorable_theme";
  DROP TYPE "public"."enum_pages_bespoke_width";
  DROP TYPE "public"."enum_pages_bespoke_theme";
  DROP TYPE "public"."enum___pages_v_explorable_v_width";
  DROP TYPE "public"."enum___pages_v_explorable_v_theme";
  DROP TYPE "public"."enum___pages_v_bespoke_v_width";
  DROP TYPE "public"."enum___pages_v_bespoke_v_theme";
  DROP TYPE "public"."enum_posts_explorable_width";
  DROP TYPE "public"."enum_posts_explorable_theme";
  DROP TYPE "public"."enum_posts_bespoke_width";
  DROP TYPE "public"."enum_posts_bespoke_theme";
  DROP TYPE "public"."enum___posts_v_explorable_v_width";
  DROP TYPE "public"."enum___posts_v_explorable_v_theme";
  DROP TYPE "public"."enum___posts_v_bespoke_v_width";
  DROP TYPE "public"."enum___posts_v_bespoke_v_theme";
  DROP TYPE "public"."enum_works_explorable_width";
  DROP TYPE "public"."enum_works_explorable_theme";
  DROP TYPE "public"."enum_works_bespoke_width";
  DROP TYPE "public"."enum_works_bespoke_theme";
  DROP TYPE "public"."enum___works_v_explorable_v_width";
  DROP TYPE "public"."enum___works_v_explorable_v_theme";
  DROP TYPE "public"."enum___works_v_bespoke_v_width";
  DROP TYPE "public"."enum___works_v_bespoke_v_theme";
  DROP TYPE "public"."enum_home_explorable_width";
  DROP TYPE "public"."enum_home_explorable_theme";
  DROP TYPE "public"."enum_home_bespoke_width";
  DROP TYPE "public"."enum_home_bespoke_theme";
  DROP TYPE "public"."enum___home_v_explorable_v_width";
  DROP TYPE "public"."enum___home_v_explorable_v_theme";
  DROP TYPE "public"."enum___home_v_bespoke_v_width";
  DROP TYPE "public"."enum___home_v_bespoke_v_theme";`)
}
