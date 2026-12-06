-- New booking pages stay out of search engines until their owner switches
-- "Show in search engines" on. Only the column default changes; existing rows keep their value.
ALTER TABLE businesses ALTER COLUMN allow_indexing SET DEFAULT false;
