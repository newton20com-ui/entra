BEGIN;
CREATE TABLE IF NOT EXISTS ticketing.request_limits (
 bucket_key text NOT NULL,
 window_start timestamptz NOT NULL,
 hits integer NOT NULL CHECK(hits>0),
 PRIMARY KEY(bucket_key,window_start)
);
GRANT SELECT,INSERT,UPDATE,DELETE ON ticketing.request_limits TO entra_app;
CREATE INDEX IF NOT EXISTS request_limits_expiry_idx ON ticketing.request_limits(window_start);
COMMIT;
