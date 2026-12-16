# IMPERIYA — Backend provider decision

## Decision

**Recommended provider: Supabase (PostgreSQL + Auth + Edge Functions + Realtime).**

This is the recommended foundation for the first online milestone, not a live connected service yet. No Supabase project, credentials, OAuth secrets, or production database have been created or configured.

## Why Supabase fits IMPERIYA

- Relational PostgreSQL data fits companies, employees, branches, contracts, markets, and a financial transaction ledger.
- Supabase Auth supports email/password and the Apple and Google social providers required for the game.
- Row Level Security (RLS) can enforce ownership boundaries for player data.
- Edge Functions provide a server-side place to validate purchases, salaries, contract progress, and other economic actions.
- Realtime can later deliver market changes, rankings, and player activity.

## Alternatives considered

### Firebase

Firebase is a strong option for mobile-first products and has a no-cost Spark tier. Its Firestore database is document-oriented, which can work, but the IMPERIYA economy has many related records and transactional relationships. PostgreSQL is a more natural fit for the planned company and ledger model.

### Supabase

Supabase provides a relational PostgreSQL database and integrated Auth, RLS, Edge Functions, and Realtime. Its current published Free tier includes 50,000 monthly active users, 500 MB database size, 5 GB egress, and 500,000 Edge Function invocations. Free projects may pause after one week of inactivity and do not include automatic backups. The current published Pro plan starts at $25/month and includes daily backups; actual costs depend on usage and region.

## Required identity methods

1. Email and password.
2. Sign in with Apple.
3. Sign in with Google.

All methods must resolve to one Supabase Auth user and one player profile/company. Account linking must verify control of both identities; never merge accounts merely because email strings look alike.

## Security model

- The browser is an untrusted client.
- Never put a Supabase service-role key or other server secret in frontend JavaScript, HTML, or public repository files.
- RLS protects player-owned reads and profile edits.
- Trusted economic writes must go through server-side functions using authenticated identity and validated inputs.
- The server computes balances and writes immutable ledger entries in database transactions. A client must never submit a trusted new balance.
- Use idempotency keys for money-changing operations to prevent duplicate processing.
- Add rate limits, audit events, backups, and monitoring before public launch.

## Delivery sequence

1. Create a Supabase project in a suitable European region and configure allowed site URLs.
2. Configure email authentication and the Apple/Google OAuth applications and callback URLs.
3. Apply the initial database migration in a development project.
4. Implement registration, sign-in, sign-out, and account recovery.
5. Add cloud company creation and versioned save migration from the current local save.
6. Move economic actions into server-side functions.
7. Add shared-world features only after ownership and transaction tests pass.

## Current status

The repository contains a proposed schema and implementation notes only. Authentication is not live, no database is connected, and the public game remains unchanged. The external Supabase project and provider credentials still need to be created/configured by the account owner. Do not commit credentials to GitHub.
