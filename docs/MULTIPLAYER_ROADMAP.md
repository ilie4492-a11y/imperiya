# IMPERIYA — Multiplayer Foundation Roadmap

## Product direction

IMPERIYA is planned as a cross-platform, persistent online business strategy game. Players build separate companies in one shared world economy and compete or cooperate with other players.

This document is a planning baseline. It does not claim that multiplayer services are implemented.

## Current prototype

- Browser-based game hosted as a static site.
- Game state is stored in the browser with localStorage under the key `imperiya-save`.
- Companies, staff, branches, contracts, cash and finance history are currently local to one browser.
- There are no player accounts, authoritative game server, shared database, matchmaking or live multiplayer yet.

## Authentication decision

The required sign-in methods are:
- Email and password, including account recovery.
- Sign in with Apple.
- Sign in with Google.

All three methods must resolve to one player profile and one company. Where a player links multiple sign-in methods, the backend must prevent duplicate companies and must verify ownership before linking identities. Authentication provider selection remains a separate technical decision; no provider credentials or live authentication have been configured yet.

## Target player experience

1. A player creates an account and chooses a company name.
2. The server creates and stores that player's company.
3. The player can sign in from iPhone, iPad, Android or desktop and continue the same company.
4. Players share a world economy: markets, tenders, rankings and company profiles.
5. Players can compete for contracts, trade where appropriate, form alliances and cooperate.
6. Server-side rules validate money, purchases, salaries, contract progress and trades to prevent client-side cheating.

## Recommended delivery phases

### Phase 0 — Protect the working prototype
- Keep the existing static game playable.
- Keep the current local save format working.
- Add export/import backup controls.
- Preserve a known-good backup branch before major changes.

### Phase 1 — Online identity and cloud saves
- Select an authentication and database provider.
- Add registration, sign-in, sign-out and password/account recovery.
- Create a player profile and one company per player initially.
- Move authoritative company state to the server.
- Add save versioning, migration and recovery.
- Never put secret service keys in browser JavaScript.

### Phase 2 — Shared world
- Create world, region and market data models.
- Add public company profiles and global/regional leaderboards.
- Add server-controlled time ticks and economic events.
- Validate all transactions on the server.

### Phase 3 — Multiplayer competition
- Add shared tenders and limited contract opportunities.
- Add market prices and player-to-player trade with transaction history.
- Add anti-cheat checks, rate limits and audit logs.

### Phase 4 — Social systems
- Add alliances, invitations, company messaging and cooperative projects.
- Add moderation, reporting, blocking and account safety tools.

### Phase 5 — Mobile release
- Make the interface responsive and accessible.
- Test on iPhone, iPad and Android.
- Decide whether to ship as a mobile web app first or build native app wrappers.
- Add privacy policy, terms, support and store compliance before public launch.

## Initial data model

- `users`: authentication identity and account status.
- `player_profiles`: display name, locale, created date and settings.
- `companies`: owner, name, headquarters, reputation and cash.
- `employees`: company, role, count and salary.
- `branches`: company, city, purchase cost and operating values.
- `contracts`: owner/company, offer, progress, deadline and status.
- `transactions`: immutable ledger entries for income, expenses and transfers.
- `world_markets`: region, product/service, price and available quantity.
- `alliances`: membership and shared projects.
- `audit_events`: server-side record of important actions.

All player-owned records must be protected by server/database access rules so one player cannot read or modify another player's private company data.

## Non-negotiable technical rules

- The server is authoritative for cash, salaries, contracts, purchases and trades.
- The browser is a client only; it must not decide trusted balances.
- Use database transactions for operations that change money or ownership.
- Keep a transaction ledger so suspicious or failed operations can be investigated.
- Back up the database separately from the source-code repository.
- Do not expose private keys, admin tokens or database service-role keys in frontend files.
- Introduce multiplayer in stages; do not remove local saves until cloud-save migration is verified.

## First implementation milestone

Before choosing a backend, compare managed options for:
- authentication,
- relational database,
- row-level access control,
- server functions,
- real-time updates,
- backups and pricing at small and growing player counts.

Then choose one provider and build a small test environment before connecting it to the live game.
