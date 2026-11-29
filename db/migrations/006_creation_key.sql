BEGIN;
ALTER TABLE ticketing.events ADD COLUMN IF NOT EXISTS creation_key uuid;
CREATE UNIQUE INDEX IF NOT EXISTS events_creation_key_unique ON ticketing.events(creation_key) WHERE creation_key IS NOT NULL;
COMMIT;
