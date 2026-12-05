# Giggit

**Giggit is a local gig marketplace.** A client posts a gig. Local giggers
quote on it. The client picks one, the money is held in escrow, the gigger
does the work, a completion code closes the job, and both sides rate each
other. Disputes freeze the money until they are resolved.

Built for Saint Lucia first — the Castries pilot, then the Windward Islands,
then the Caribbean. It is the first live production from TAIG, and the
general public is the bar it has to clear.

## Maintainer

Sole maintainer and operator: **Tee (Sanil Dale Tison)** — the-ai-guy-2k.
Partner: **Musty (Mustaphar Felicien)**, Training Officer at the National
Skills Development Centre in Castries, Saint Lucia — partner and client at
once: his infra is our infra.

## How it is built

Giggit is built with the **Nebula method**: the job is written as a goal,
broken into small verified steps (ACIs), each step built by a worker and
verified before the next one moves. The method behind it lives in the
[RFC for AI](https://github.com/the-ai-guy-2k/RFC-for-AI).

The engine is one file, `src/services/giggitStore.js`, with one JSON store
and eight engines inside it:

- **Matching** — gigs to giggers
- **Escrow** — money held until the job closes (simulated in testing)
- **Pricing** — smart pricing on each gig
- **Completion Code** — the code that closes a finished gig
- **Dispute** — freeze is built; resolve is not built yet
- **Ratings** — both ways
- **Notification** — in-app only
- **Commission** — 15 / 10 / 5

## Status

Live at **https://taigtsp.duckdns.org/giggit/** — down while the host is
down. The server (Droplet) has been unreachable since December 3, 2026;
the app itself is up to date in this repo and deploys from `main`.

## Run it

```sh
npm ci
npm start          # PORT env, default 3000 — app at /giggit/
```

First run seeds from `data/giggit.json`. Live state lives in
`nebula_local/giggit.json` (gitignored, never committed).

## Test it

```sh
npm run smoke      # boots the server, hits the read endpoints + the PWA
```

## History

Split out of the
[TAIG NOPE Portal](https://github.com/the-ai-guy-2k/taig_nope_portal)
(`origin/main` 6ff702c) on December 5, 2026, with git history preserved.
The portal copy stays in place until the deploy is re-pointed — removal
is a separate decision.
