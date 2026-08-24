# Classline - Real-Time Low-Level Design (LLD) Interview Platform

Classline is a production-grade Low-Level Design (LLD) mock interview platform designed to prepare software engineering candidates (SDE-1, SDE-2, SDE-3 / Staff) for technical design rounds at top technology companies (Google, Uber, Amazon, Meta, Stripe).

---

## 🌟 Key Features

### 1. ⏱️ Authentic 45-Minute Timed Interview Flow
- **Phase 1: Clarification & Scoping (00:00 - 07:00)**: Engage in real-time interactive dialogue with an AI Senior Staff Interviewer, clarify constraints, and record functional/non-functional requirements & assumptions in a structured ledger.
- **Phase 2: Domain Modeling & Live UML Canvas (07:00 - 20:00)**: Build classes, interfaces, enums, encapsulated attributes, and methods. Connect entities visually with typed UML relationships (*Composition*, *Aggregation*, *Inheritance*, *Association*). A deterministic rubric gate validates domain coverage in real-time.
- **Phase 3: Code Implementation & Visible Tests (20:00 - 40:00)**: Multi-language Monaco code editor (Java, Python, C++, TypeScript) with one-click code boilerplate generation synced from your UML design, plus in-browser visible unit testing and custom sandboxes.
- **Phase 4: Stress Judge & Interviewer Pushback (40:00 - 45:00)**: Submit code against hidden scale suites, concurrency/thread-safety checks, boundary conditions, and answer architectural pushback questions.
- **Phase 5: Post-Interview Scorecard & Reference Solutions**: Get an objective 0–100 score, Hiring Verdict (*Strong Hire*, *Hire*, *Lean Hire*, *No Hire*), 4-pillar competency breakdown, and canonical reference implementations.

### 2. 👤 Candidate ID & Lifetime Profile
- Create and customize Candidate IDs.
- Select target levels (*SDE-1*, *SDE-2*, *SDE-3 / Staff*, *Tech Lead*).
- Select preferred languages and target companies.
- Track total rounds completed, average score trend, and view historical interview scorecards.

### 3. 📚 Curated Problem Library
1. **Multi-Floor Parking Lot System** (Concurrency, vehicle allocations, dynamic pricing strategies)
2. **Multi-Elevator Dispatch System** (SCAN / LOOK algorithm, internal/external requests, state machines)
3. **Splitwise Expense Sharing** (Equal, exact, percentage splits, debt simplification graph algorithm)
4. **API Rate Limiter** (Token Bucket, Sliding Window Log, concurrency locks)
5. **High-Performance LRU/LFU Cache with TTL** (Doubly Linked List + Map, ReadWriteLock)
6. **Movie Ticket Booking / BookMyShow** (5-minute temporary seat locking, concurrent checkouts)
7. **Multi-Channel Notification Engine** (Observer pattern, retry policies with backoff, user preferences)
8. **State-Driven Vending Machine** (State pattern, change return algorithm, inventory tracking)

---

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Run Locally in Development Mode
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```
