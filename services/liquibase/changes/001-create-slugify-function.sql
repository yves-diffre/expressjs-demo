CREATE EXTENSION IF NOT EXISTS "unaccent";

CREATE OR REPLACE FUNCTION "slugify" ("value" TEXT) RETURNS TEXT AS $$
  SELECT
    trim(
      '-'
      FROM
        regexp_replace(
          regexp_replace(lower(unaccent (value)), '[''"]+', '', 'g'),
          '[[:space:][:punct:]]+',
          '-',
          'g'
        )
    );
$$ LANGUAGE SQL IMMUTABLE PARALLEL SAFE STRICT;
