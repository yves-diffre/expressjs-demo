CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE "articles_status" AS ENUM('Draft', 'Published');

CREATE TABLE IF NOT EXISTS "articles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "authorId" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "dateCreated" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "dateModified" timestamptz,
  "datePublished" timestamptz,
  "description" varchar(250) NOT NULL,
  "image" varchar(100) NOT NULL,
  "name" varchar(100) NOT NULL,
  "slug" varchar(100) NOT NULL,
  "status" "articles_status" DEFAULT 'Draft' NOT NULL,
  "text" text NOT NULL
);

CREATE INDEX "articles_list_author_index" ON "articles" ("authorId", "dateCreated" DESC, "id" DESC);
CREATE INDEX "articles_list_published_index" ON "articles" ("status", "datePublished" DESC, "id" DESC) WHERE "status" = 'Published';
CREATE INDEX "articles_search_description_index" ON "articles" USING GIN ("description" gin_trgm_ops);
CREATE INDEX "articles_search_name_index" ON "articles" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "articles_slug_index" ON "articles" ("slug");

CREATE OR REPLACE FUNCTION "set_dateModified" () RETURNS TRIGGER AS $$
  BEGIN
    IF NEW IS DISTINCT FROM OLD THEN
      NEW."dateModified" := CURRENT_TIMESTAMP;
    END IF;
    RETURN NEW;
  END;
$$ LANGUAGE plpgsql;
CREATE OR REPLACE TRIGGER "articles_set_dateModified_on_update" BEFORE
UPDATE ON "articles" FOR EACH ROW
EXECUTE FUNCTION "set_dateModified" ();

CREATE OR REPLACE FUNCTION "set_datePublished" () RETURNS TRIGGER AS $$
  BEGIN
    IF NEW."status" = 'Published' AND NEW."datePublished" IS NULL AND OLD."datePublished" IS NULL THEN
      NEW."datePublished" := CURRENT_TIMESTAMP;
    END IF;
    RETURN NEW;
  END;
$$ LANGUAGE plpgsql;
CREATE OR REPLACE TRIGGER "articles_set_datePublished_on_insert" BEFORE
INSERT ON "articles" FOR EACH ROW
EXECUTE FUNCTION "set_datePublished" ();
CREATE OR REPLACE TRIGGER "articles_set_datePublished_on_update" BEFORE
UPDATE ON "articles" FOR EACH ROW
EXECUTE FUNCTION "set_datePublished" ();

CREATE OR REPLACE FUNCTION "set_slug" () RETURNS TRIGGER AS $$
  BEGIN
    IF NEW."name" IS DISTINCT FROM OLD."name" THEN
      NEW."slug" := slugify(NEW.name);
    END IF;
    RETURN NEW;
  END;
$$ LANGUAGE plpgsql;
CREATE OR REPLACE TRIGGER "articles_set_slug_on_insert" BEFORE
INSERT ON "articles" FOR EACH ROW
EXECUTE FUNCTION "set_slug" ();
CREATE OR REPLACE TRIGGER "articles_set_slug_on_update" BEFORE
UPDATE ON "articles" FOR EACH ROW
EXECUTE FUNCTION "set_slug" ();
