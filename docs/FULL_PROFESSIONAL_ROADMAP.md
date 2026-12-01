# RK DEVELOPERS — Full Professional Edition

## Product objective
Evolve the existing Expo Android Labour Payment Manager into a reliable construction labour, site and payment management system. Android remains the first-class target. Preserve existing user data and current workflows while features are introduced incrementally.

## Baseline observed in the repository
- Expo SDK 54, React Native 0.81.4, TypeScript strict mode.
- Single-screen-tree implementation in `App.tsx`.
- Local payments stored in AsyncStorage key `rk_payments_v1`.
- Custom labour types stored in `rk_custom_labour_types`.
- AI endpoint and shared scanner token stored in `rk_ai_endpoint_v1` and `rk_ai_access_token_v1`.
- Existing screens: home, entry, history, details, scan, reports, settings, labour and saved.
- Existing PDF sharing and JSON backup export; no cloud restore or sync yet.
- Payment data has no user/site foreign keys or server-generated IDs yet.
- The Cloudflare Worker exists separately under `cloudflare-worker/`; it is not yet proven deployed or connected end-to-end.

## Non-negotiable data safety rules
1. Never clear, overwrite, or migrate the legacy AsyncStorage keys destructively.
2. Take a timestamped JSON export before any schema-changing release.
3. Read legacy v1 arrays and future versioned envelopes.
4. Keep a migration report and flag malformed rows for manual review; do not silently discard them.
5. Keep old app data readable until the user has verified the new database copy.
6. Cloud sync must use idempotency keys and server-side transactions; never use device clocks as the authoritative sequence.
7. Deletion should be soft-delete with audit history and an explicit retention policy.
8. Every release must pass typecheck, build, migration tests and a restore test before APK distribution.

## Phased implementation

### Phase 0 — Data safety and architecture (started)
- Inventory existing storage keys and record shape.
- Add backward-compatible, non-destructive legacy reader.
- Add migration/backup documentation and release gates.
- Next: wire timestamped export + restore validation and test legacy fixtures.

### Phase 1 — Core app quality
- Modularize App.tsx into screens, reusable form controls, domain models and storage repository.
- Improve date/phone/number validation and payment calculations.
- Add edit/delete confirmation, duplicate warnings and payment method/reference fields.
- Add robust empty/loading/error states and responsive premium UI.
- Add audit metadata (createdAt, updatedAt, createdBy) without changing legacy records in place.

### Phase 2 — Labour and site management
- Labour profile: stable ID, name, phone, category, contact details, active status.
- Site profile: stable ID, name, location, client/contact, start/end dates, budget and status.
- Link new payments to labourId and siteId; retain original name/site snapshots for old records.
- Labour/site histories, advance ledger and outstanding balance.

### Phase 3 — Identity and roles
- Admin and staff accounts, secure sign-in, session expiry and sign-out.
- Server-enforced role permissions; admin manages users, sites, settings and corrections.
- Staff can create entries and scan sheets; sensitive edits/deletes require permission.
- Activity log records actor, timestamp, action and before/after values.
- Never treat a shared token embedded in a mobile app as production authentication.

### Phase 4 — Cloud database and sync
- Select managed database after cost, region, security and backup review.
- Define users, memberships, labour, sites, payments, payment_items, advances, scan_jobs, audit_events and sync metadata.
- Server-generated IDs, unique idempotency keys, transaction-safe writes and conflict resolution.
- Offline-first outbox, retry queue, sync status, last successful sync and manual retry.
- Multi-device restore and backup verification before enabling cloud as source of truth.

### Phase 5 — AI smart scanner
- Deploy and health-check Cloudflare Worker; store Gemini key and app/backend credential as Worker Secrets.
- Add authentication, per-user authorization, rate limiting and request-size limits before production.
- Validate schema and arithmetic; never silently trust AI-extracted amount or phone.
- Show uncertain fields, original image and extracted rows for human review before save.
- Keep offline OCR as fallback and record scan outcome without storing unnecessary image copies.

### Phase 6 — Reports and documents
- Daily, weekly, monthly, date-range, site, labour, category, advance and payment-mode reports.
- PDF receipt, site statement, labour statement and monthly expense report.
- Excel export with totals and filterable columns.
- Reconcile report totals against payment ledger with automated tests.

### Phase 7 — Tamil and English
- Centralized translation dictionary; no hard-coded screen labels.
- User-selectable language saved per device/account.
- Localized dates, numbers and currency; verify Tamil font rendering in PDF.
- Keep stored category identifiers language-neutral.

### Phase 8 — Release readiness
- Unit tests for calculations, migrations, sync conflicts and scanner parsing.
- Android tests on small/large screens and low-connectivity conditions.
- Backup → reinstall → restore test; upgrade test from existing APK data.
- APK build, versioned release notes and rollback plan.

## Current delivery boundary
Only Phase 0 groundwork is being committed now. No existing payment records are changed, no cloud database is switched on, and no production authentication or deployment is claimed complete.
