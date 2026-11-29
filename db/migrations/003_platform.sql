BEGIN;
ALTER TABLE ticketing.events ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','unlisted','private')),
 ADD COLUMN IF NOT EXISTS timezone text NOT NULL DEFAULT 'Africa/Ouagadougou',
 ADD COLUMN IF NOT EXISTS accent text NOT NULL DEFAULT '#C83D27' CHECK(accent ~ '^#[0-9A-Fa-f]{6}$'),
 ADD COLUMN IF NOT EXISTS fee_payer text NOT NULL DEFAULT 'organizer' CHECK(fee_payer IN ('buyer','organizer'));
ALTER TABLE ticketing.tickets ADD COLUMN IF NOT EXISTS recovery_version smallint NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS ticketing.event_reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),event_id uuid NOT NULL REFERENCES ticketing.events(id),reason text NOT NULL CHECK(length(reason) BETWEEN 5 AND 500),reporter_auth_id text,created_at timestamptz NOT NULL DEFAULT now(),status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','reviewed','dismissed')));
GRANT SELECT,INSERT ON ticketing.event_reports TO entra_app;
CREATE INDEX IF NOT EXISTS events_discovery_idx ON ticketing.events(status,visibility,starts_at);
CREATE INDEX IF NOT EXISTS orders_buyer_idx ON ticketing.orders(buyer_auth_id,created_at DESC);
COMMIT;
