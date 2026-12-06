-- Rollback for 0007_indexing_opt_in.
ALTER TABLE businesses ALTER COLUMN allow_indexing SET DEFAULT true;
