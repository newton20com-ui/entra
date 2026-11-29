# ENTRA — validation avant publication

Branch: internal-entra-account-events. No merge into main, no Vercel deployment during this internal work.

## Required release prerequisites
- Use isolated Neon QA database with migrations 002–007; production migrations are NOT applied yet.
- Configure a persistent, randomly generated TICKET_RECOVERY_SECRET (32+ characters) once before release. Do not rotate without migration strategy.
- Confirm managed Neon Auth email/password mode, no signup confirmation, trusted origins and valid cookie secret. Test signup, login, reopen installed PWA, logout, profile and password changes.
- Configure PayDunya sandbox credentials (test only), test checkout and independent verification. Real checkout, real refunds, payouts, signed webhooks and settlement remain disabled until credentials and operational design are approved. Do not enable paid event publication.
- Configure moderator account IDs before using reports queue; moderation presently reviews reports, not automated takedown.
- Confirm rate limit headers with Vercel; schedule cleanup of expired request_limits rows and tune shared-network thresholds.
- Configure actual public base URL before a new domain rollout. Some share/embed links still use entra-ten.vercel.app.
- Email delivery/password reset remains unavailable; never link legacy anonymous bookings based only on unverified email.

## Browser/device checks
1. Mobile participant/organizer switch from settings, center +, discovery filter combinations, no footer, portrait/narrow layouts, FR/EN labels.
2. Create event with poster, multi-type tickets, local draft restoration after refresh, preview, publish, change visibility and private invitation revocation.
3. Authenticated and guest reservations, retry after lost response, QR recovery from a second device, expired/cancelled event, sold-out quota, duplicate check-in. Verify private event image cannot be accessed without permission.
4. Organizer edits draft prices/capacity and published capacity; cancel a free event with bookings and confirm invalid QR; ensure paid/pending cancellation is refused. Export CSV as owner, deny another account, verify formula safety.
5. QR camera on Android/iOS, manual fallback, widget on a separate website, PWA install and offline fallback.
6. Apply production migrations ONLY when approved and backed up. Verify GitHub CI for the exact release commit and execute smoke tests; then merge/deploy only on authorization.

## Known limitations
Advanced branding is limited to poster/accent, not custom themes or domains. Draft autosave is device-local. Some secondary/server texts remain French. Actual browser E2E, live mobile camera and sandbox payment require external environment and credentials. No real-money payments enabled.
