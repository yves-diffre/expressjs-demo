CREATE EXTENSION IF NOT EXISTS "citext";

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" citext UNIQUE NOT NULL,
  "name" varchar(100) NOT NULL,
  "password" text NOT NULL,
  "slug" varchar(100) NOT NULL
);

CREATE INDEX "users_slug_index" ON "users" ("slug");

CREATE OR REPLACE FUNCTION "set_slug" () RETURNS TRIGGER AS $$
  BEGIN
    IF NEW."name" IS DISTINCT FROM OLD."name" THEN
      NEW."slug" := slugify(NEW.name);
    END IF;
    RETURN NEW;
  END;
$$ LANGUAGE plpgsql;
CREATE OR REPLACE TRIGGER "users_set_slug_on_insert" BEFORE
INSERT ON "users" FOR EACH ROW
EXECUTE FUNCTION "set_slug" ();
CREATE OR REPLACE TRIGGER "users_set_slug_on_update" BEFORE
UPDATE ON "users" FOR EACH ROW
EXECUTE FUNCTION "set_slug" ();
