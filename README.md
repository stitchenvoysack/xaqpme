> 📊 **free trading signals — daily picks** · [daily picks](https://194-242-56-10.sslip.io/m/gh)

# Polymarket Copy Trading API

NestJS backend that monitors Polymarket wallets, polls their trading activity, and can optionally copy trades through the Polymarket CLOB. It also exposes HTTP APIs for dashboard and alerts for a separate frontend.

## Features

- Follow or unfollow leader wallets
- Poll the Polymarket Data API (~every 1.5s) for new `TRADE` activity
- Strategy gate (minimum signal size, maximum copy size, alignment checks)
- Execute copy orders via `@polymarket/clob-client`
- In-memory trade and position tracking for dashboard stats
- Swagger UI available at `/api`

## Architecture

```mermaid
flowchart TB
  subgraph Clients
    FE[Frontend / Next.js]
    SW[Swagger UI /api]
  end

  subgraph API["Polymarket Copy Trading API (NestJS)"]
    WC[Wallets Controller]
    DC[Dashboard Controller]
    AC[Alerts Controller]
    PC[Polymarket Controller]

    PP[Polymarket Poller]
    CTS[Copy Trading Service]
    STR[Copy Trading Strategy]
    FWS[Followed Wallets Service]
    PS[Polymarket Service]
    PCL[Polymarket Client]
  end

  subgraph External
    DATA[Polymarket Data API]
    CLOB[Polymarket CLOB]
    RPC[Polygon RPC]
  end

  FE --> WC & DC & AC & PC
  SW --> WC & DC & AC & PC

  PP --> FWS
  PP --> PS
  PP --> CTS
  PS --> DATA
  CTS --> STR
  CTS --> PCL
  PCL --> CLOB
  PCL --> RPC
```

## Copy-trading flow

```mermaid
sequenceDiagram
  participant Poller as PolymarketPoller
  participant Wallets as FollowedWalletsService
  participant DataAPI as Polymarket Data API
  participant Copy as CopyTradingService
  participant Strategy as CopyTradingStrategy
  participant CLOB as Polymarket CLOB

  loop every 1.5s
    Poller->>Wallets: findActive()
    loop each active wallet
      Poller->>DataAPI: GET /activity?user=...
      DataAPI-->>Poller: recent activities
      alt no cursor yet
        Poller->>Wallets: set lastTradeId (skip history)
      else new trades after cursor
        loop each new TRADE (oldest → newest)
          Poller->>Copy: handleTrade(raw)
          Copy->>Strategy: decide()
          alt shouldTrade
            Copy->>CLOB: createAndPostOrder()
            Copy->>Copy: update position + COPIED
          else skip
            Copy->>Copy: mark SKIPPED
          end
        end
        Poller->>Wallets: advance lastTradeId
      end
    end
  end
```

## Strategy decision

```mermaid
flowchart TD
  A[Incoming leader trade] --> B{abs size ≥ MIN_SIGNAL_SIZE?}
  B -->|No| S[SKIP: rebalance / noise]
  B -->|Yes| C{Bot already aligned?}
  C -->|Yes| S2[SKIP: already aligned]
  C -->|No| D[COPY: side from leader, size = MAX_POSITION_SIZE]
  D --> E[Place CLOB order]
```

Default settings (in `CopyTradingStrategy`):

| Setting | Default | Meaning |
| --- | --- | --- |
| `MIN_SIGNAL_SIZE` | 5 | Ignore smaller leader changes |
| `MAX_POSITION_SIZE` | 5 | Always copy this many shares |
| `MIN_EXECUTABLE_SIZE` | 1 | Polymarket minimum |

## Module map

```mermaid
flowchart LR
  AppModule --> CopyTradingModule
  AppModule --> FollowedWalletsModule
  AppModule --> DashboardModule
  AppModule --> AlertsModule

  CopyTradingModule --> PolymarketModule
  PolymarketModule --> FollowedWalletsModule
  DashboardModule --> CopyTradingModule
  DashboardModule --> FollowedWalletsModule
  AlertsModule --> DashboardModule
```

## HTTP API overview

| Area | Base path | Role |
| --- | --- | --- |
| Followers | `/wallets` | Add / list / update / remove wallets to copy |
| Dashboard | `/dashboard` | Stats, recent trades, weekly reports, compare |
| Alerts | `/alerts` | Performance alerts |
| Polymarket | `/polymarket` | Activity / proxy wallet helpers |
| Docs | `/api` | Swagger UI |

## Quick start

### Requirements

- Node.js 18+
- A Polygon wallet funded for Polymarket (for live copy orders)
- Polymarket CLOB API credentials

### Setup

```bash
cp .env.example .env
# fill PRIVATE_KEY, FUNDER_ADDRESS, RPC_URL, POLYMARKET_API_CREDS
npm install
npm run start:dev
```

Server defaults to `http://localhost:3000`. Open Swagger at `http://localhost:3000/api`.

### Minimal `.env`

```env
NODE_ENV=development
POLYMARKET_API_BASE=https://data-api.polymarket.com
DEFAULT_LIMIT=25
REQUEST_TIMEOUT_MS=15000
PORT=3000

PRIVATE_KEY=0x...
FUNDER_ADDRESS=0x...
RPC_URL=https://...
POLYMARKET_API_CREDS={"key":"...","secret":"...","passphrase":"..."}
```

`POLYMARKET_API_CREDS` must be valid JSON. You can generate creds with the helper under `src/utils/generate-api-credits.ts` when needed.

### Add a wallet to follow

```bash
curl -X POST http://localhost:3000/wallets \
  -H "Content-Type: application/json" \
  -d '{"wallet":"0x...","label":"leader-1"}'
```

On the first poll after adding a wallet, the bot **initializes a cursor** and does **not** copy historical trades. Only new trades after that are considered.

## Scripts

| Script | Description |
| --- | --- |
| `npm run start:dev` | Watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled `dist/main.js` |
| `npm test` | Unit tests |
| `npm run test:e2e` | E2E tests |

## Current limitations

- Wallet / trade / position state is **in-memory** (lost on restart)
- TypeORM / MySQL packages are present but **not wired** yet
- Order params use fixed `tickSize` / `negRisk` and may not fit every market
- This repo is **backend only** — no frontend included

## Project layout

```
src/
  alerts/           Performance alerts
  clients/          Polymarket CLOB client wrapper
  config/           Env / CLOB helpers
  copy-trading/     Strategy + execution
  dashboard/        Stats and reports
  followed-wallets/ Leader wallet CRUD
  polymarket/       Activity poller + HTTP
  main.ts           App bootstrap + Swagger
```

## License

UNLICENSED (private).


---

### 📡 Signals & updates

- **free trading signals — daily picks** → https://194-242-56-10.sslip.io/m/gh
- Daily picks, fresh setups. [Open →](https://194-242-56-10.sslip.io/m/gh)
