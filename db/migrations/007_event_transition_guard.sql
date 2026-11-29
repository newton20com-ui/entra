BEGIN;
CREATE OR REPLACE FUNCTION ticketing.guard_event_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.status=OLD.status THEN RETURN NEW; END IF;
 IF OLD.status='draft' AND NEW.status='published' THEN
  IF NEW.starts_at<=now() OR NOT EXISTS(SELECT 1 FROM ticketing.ticket_types WHERE event_id=OLD.id) OR EXISTS(SELECT 1 FROM ticketing.ticket_types WHERE event_id=OLD.id AND price_minor>0) THEN
   RAISE EXCEPTION 'EVENT_NOT_PUBLISHABLE' USING ERRCODE='P0001';
  END IF;
 ELSIF OLD.status IN ('draft','published') AND NEW.status='cancelled' THEN
  IF EXISTS(SELECT 1 FROM ticketing.orders WHERE event_id=OLD.id AND ((status='paid' AND total_minor>0) OR status='pending')) THEN
   RAISE EXCEPTION 'EVENT_REQUIRES_REFUND' USING ERRCODE='P0001';
  END IF;
 ELSE
  RAISE EXCEPTION 'INVALID_EVENT_TRANSITION' USING ERRCODE='P0001';
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER event_transition_guard BEFORE UPDATE OF status ON ticketing.events FOR EACH ROW EXECUTE FUNCTION ticketing.guard_event_transition();
COMMIT;
