CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE "Article" ADD COLUMN IF NOT EXISTS "searchVector" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B')
  ) STORED;

CREATE INDEX IF NOT EXISTS article_search_vector_idx ON "Article" USING GIN ("searchVector");
CREATE INDEX IF NOT EXISTS article_title_trgm_idx ON "Article" USING GIN (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS article_normalized_title_trgm_idx ON "Article" USING GIN ("normalizedTitle" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS tag_name_trgm_idx ON "Tag" USING GIN (name gin_trgm_ops);
