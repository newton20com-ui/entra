BEGIN;
ALTER TABLE ticketing.events ADD COLUMN IF NOT EXISTS invite_hash text;
CREATE TABLE IF NOT EXISTS ticketing.sandbox_invoices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 event_id uuid NOT NULL REFERENCES ticketing.events(id),
 owner_auth_id text NOT NULL,
 ticket_type_id uuid NOT NULL REFERENCES ticketing.ticket_types(id),
 amount_minor bigint NOT NULL CHECK(amount_minor>0),
 currency char(3) NOT NULL CHECK(currency='XOF'),
 provider_token text UNIQUE,
 status text NOT NULL DEFAULT 'creating' CHECK(status IN ('creating','pending','paid','failed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE ON ticketing.sandbox_invoices TO entra_app;
GRANT UPDATE ON ticketing.event_reports TO entra_app;
COMMIT;
