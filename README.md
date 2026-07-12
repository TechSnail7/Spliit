<p align="center">
  <h1 align="center">⚡ Spliit | Collaborative Expense Management System</h1>
  <p align="center"><strong>Production-Grade Financial Platform & Optimal Min-Cash-Flow Debt Simplifier</strong></p>
  <p align="center">
    <a href="#overview">Overview</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#min-cash-flow-debt-simplification-on-log-n">Debt Simplification Algorithm</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#api-reference">API Reference</a>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14%20App%20Router-black?style=flat-square&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma" alt="Prisma">
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Algorithm-Min--Cash--Flow-00C853?style=flat-square" alt="Algorithm">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
</p>

---

## Overview

**Spliit** is a production-grade collaborative financial infrastructure platform built using **Next.js (App Router)** and **Prisma ORM** to automate group debt tracking, multi-currency ledger management, and optimal debt graph reduction.

When groups travel together, share apartments, or run shared projects, peer-to-peer debts quickly form cyclic chains ($A \rightarrow B \rightarrow C \rightarrow A$). Spliit incorporates a custom **Min-Cash-Flow graph reduction engine** (`lib/algorithm/simplifyDebts.ts`) that instantly reduces any complex web of group debts down to the theoretical minimum number of peer-to-peer settlement transactions.

---

## Key Capabilities

- ⚡ **Next.js App Router & TypeScript**: Server and client components with strict TypeScript safety and Zod API schema validation.
- 🧮 **Automated Debt Simplification ($O(N \log N)$)**: Greedy Min-Cash-Flow algorithm matching largest debtors and creditors to eliminate redundant payments.
- 💸 **Flexible Expense Split Modes**:
  - **Equal**: Automatic division across selected participants.
  - **Exact**: Custom individual dollar amounts verified against total.
  - **Percentage**: Custom percentage weights summing to 100%.
  - **Shares**: Custom proportional share ratios.
- 🔒 **Secure REST API Endpoints**: Production endpoints (`/api/groups`, `/api/groups/[id]/expenses`, `/api/groups/[id]/settle`, `/api/groups/[id]/simplify`) handling asynchronous transaction states and relational splits.
- 🎨 **Stunning Dark-Mode UI**: Glassmorphism aesthetic with interactive modals, category badges, member avatars, and live debt network cards.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   Next.js 14 Web Application (Client)                  │
│   ┌─────────────────────┐  ┌──────────────────┐  ┌─────────────────┐   │
│   │   Group Dashboard   │  │   Expense Modal  │  │  Settle Modal   │   │
│   └──────────┬──────────┘  └────────┬─────────┘  └────────┬────────┘   │
└──────────────┼──────────────────────┼─────────────────────┼────────────┘
               │ REST / JSON          │ POST                │ POST
               ▼                      ▼                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Next.js App Router API Routes Layer                   │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ Zod Input Validation & Transactional State Orchestration      │   │
│   └────────────────────────────────┬───────────────────────────────┘   │
└────────────────────────────────────┼───────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Spliit Financial Engine                         │
│                                                                        │
│   ┌─────────────────────────────┐    ┌─────────────────────────────┐   │
│   │ Ledger Calculation Engine   │    │ Min-Cash-Flow Simplifier    │   │
│   │ Computes Net Balances &     │    │ O(N log N) Greedy Debtor /  │   │
│   │ Multi-Mode Splits           │    │ Creditor Graph Matching     │   │
│   └──────────────┬──────────────┘    └──────────────┬──────────────┘   │
└──────────────────┼──────────────────────────────────┼──────────────────┘
                   │                                  │
                   ▼                                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│               Prisma ORM Layer (SQLite / PostgreSQL DB)                │
│   ┌──────────┐   ┌───────────┐   ┌─────────┐   ┌──────────────┐        │
│   │  Users   │   │  Groups   │   │ Expense │   │ Settlements  │        │
│   └──────────┘   └───────────┘   └─────────┘   └──────────────┘        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Min-Cash-Flow Debt Simplification ($O(N \log N)$)

Consider 4 friends on a Tokyo trip:
- **Alice** pays $1,200 for Airbnb (Net balance: `+$300.00`)
- **Bob** pays $480 for Shinkansen tickets (Net balance: `+$120.00`)
- **Charlie** pays $320 for Wagyu dinner (Net balance: `-$210.00`)
- **Diana** didn't pay upfront (Net balance: `-$210.00`)

Without simplification, Charlie and Diana would have to make multiple separate payments to both Alice and Bob.
Spliit's algorithm reduces this network into the minimal **2 clean payments**:
1. **Charlie** $\rightarrow$ **Alice**: `$210.00`
2. **Diana** $\rightarrow$ **Alice**: `$90.00`
3. **Diana** $\rightarrow$ **Bob**: `$120.00`

---

## Quick Start

### 1. Installation

```bash
# Clone repository
git clone https://github.com/TechSnail7/Spliit.git
cd Spliit

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

### 2. Initialize & Seed Database

Push the Prisma schema and seed realistic Tokyo Trip and Roommate demo data:

```bash
npm run db:push
npm run db:seed
```

### 3. Run Automated Unit Tests

Run Vitest suite verifying the Min-Cash-Flow graph reduction and split modes:

```bash
npm test
```

### 4. Start Development Server

```bash
npm run dev
```

Open your browser at **http://localhost:3000** to explore the interactive dashboard.

---

## API Reference

### `GET /api/groups`
Returns all collaborative groups with member counts and total spend summary.

### `POST /api/groups`
Creates a new expense group.
```json
{
  "name": "Tokyo Trip 2026",
  "category": "trip",
  "currency": "USD",
  "ownerId": "uuid-1",
  "memberIds": ["uuid-1", "uuid-2", "uuid-3"]
}
```

### `GET /api/groups/[id]`
Returns complete group dashboard: members, ledger summary, expenses, settlements, and minimal simplification graph.

### `POST /api/groups/[id]/expenses`
Adds an expense with transactional split computation across participants.
```json
{
  "title": "Ginza Wagyu Omakase",
  "amount": 320.0,
  "category": "food",
  "payerId": "uuid-3",
  "splitMode": "EQUAL",
  "participantIds": ["uuid-1", "uuid-2", "uuid-3", "uuid-4"]
}
```

### `POST /api/groups/[id]/settle`
Logs a direct peer-to-peer payment settling a balance.
```json
{
  "payerId": "uuid-3",
  "payeeId": "uuid-1",
  "amount": 210.0
}
```

---

## License

MIT License — see [LICENSE](LICENSE) for details.
