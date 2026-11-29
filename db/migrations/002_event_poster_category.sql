BEGIN;
ALTER TABLE ticketing.events ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'other' CHECK(category IN ('music','sports','conference','culture','party','other'));
CREATE TABLE IF NOT EXISTS ticketing.event_posters (
 event_id uuid PRIMARY KEY REFERENCES ticketing.events(id) ON DELETE CASCADE,
 image_bytes bytea NOT NULL CHECK(octet_length(image_bytes) BETWEEN 4 AND 350000)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON ticketing.event_posters TO entra_app;
COMMIT;
