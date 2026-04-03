# GenAI Defensa Argentina – AI-Powered Defense Operating System
## Architecture Documentation

---

## 1. SYSTEM OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DEFENSE OPERATING SYSTEM (DOS)                    │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    FRONTEND (React/TS/Tailwind)               │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │    │
│  │  │ Map Panel│ │  Agents  │ │  Alerts  │ │Recommendations│   │    │
│  │  │ (C2 View)│ │  Status  │ │   Feed   │ │    Panel      │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │ Mission View │ Agent Activity │ Reports │ Audit Logs │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                          │ WebSocket + REST                           │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    BACKEND API (Express/TS)                   │    │
│  │  /api/agents  /api/missions  /api/tasks  /api/alerts         │    │
│  │  /api/reports /api/users     /api/logs   /api/orchestrator   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                          │                                            │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              ORCHESTRATION ENGINE (Digital Chief of Staff)   │    │
│  │                                                               │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │    │
│  │  │  Task Router │  │ Workflow Eng │  │  Context Manager │  │    │
│  │  │  (Priority   │  │  (Temporal-  │  │  (Global State)  │  │    │
│  │  │   Queue)     │  │   like)      │  │                  │  │    │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                          │                                            │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    AI AGENT LAYER                             │    │
│  │                                                               │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │    │
│  │  │ Budget   │ │Strategic │ │ Meeting  │ │    After     │   │    │
│  │  │ Planner  │ │ Analyst  │ │   Docs   │ │Action Report │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │    │
│  │  │Procurement│ │  OSINT  │ │  Human  │ │  Logistics   │   │    │
│  │  │ Assistant│ │ Research │ │Resources│ │   Analyst    │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                          │                                            │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    DATA LAYER                                 │    │
│  │                                                               │    │
│  │  ┌──────────────────┐     ┌──────────────────────────────┐  │    │
│  │  │   PostgreSQL      │     │     Vector Store (pgvector)  │  │    │
│  │  │  - users          │     │     - document embeddings    │  │    │
│  │  │  - agents         │     │     - semantic search        │  │    │
│  │  │  - tasks          │     │     - RAG context            │  │    │
│  │  │  - missions       │     └──────────────────────────────┘  │    │
│  │  │  - alerts         │                                        │    │
│  │  │  - logs           │     ┌──────────────────────────────┐  │    │
│  │  │  - reports        │     │     Shared Memory             │  │    │
│  │  │  - conversation_  │     │     - conversation_messages   │  │    │
│  │  │    messages       │     │     - conversation_facts      │  │    │
│  │  │  - conversation_  │     │     - operational_context     │  │    │
│  │  │    facts          │     └──────────────────────────────┘  │    │
│  │  │  - operational_   │                                        │    │
│  │  │    context        │                                        │    │
│  │  │  - recommendations│                                        │    │
│  │  └──────────────────┘                                        │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. COMPONENT BREAKDOWN

### 2.1 Frontend (React + TypeScript + Tailwind)
- **Command Center Dashboard**: Real-time map, agent status, alert feed, recommendations
- **Mission View**: Active/planned missions, objectives, timeline
- **Agent Activity View**: Per-agent logs, task history, performance metrics
- **Reports View**: AAR library, AI-generated reports, classification labels
- **Audit Logs**: Full audit trail with AI reasoning/explainability

### 2.2 Backend API (Express + TypeScript)
- RESTful endpoints for all entities
- WebSocket server for real-time push
- JWT authentication with clearance levels
- Rate limiting and request logging
- Modular route/controller/service pattern

### 2.3 Orchestration Engine
- Central task router with priority queue
- Workflow engine supporting linear and branching workflows
- Global context store shared across agents
- Event bus (EventEmitter) for inter-agent communication
- Automatic workflow triggers on alert/event conditions

### 2.4 AI Agent Layer
Each agent:
- Has a unique system prompt defining its role and capabilities
- Exposes a standardized `processTask(input)` → `output` interface
- Publishes results back to orchestrator
- Logs all reasoning to audit trail

### 2.5 Data Layer
- PostgreSQL for structured data (Supabase-compatible)
- pgvector extension for semantic search / RAG
- Shared memory tables for multi-agent context
- Event-sourced audit log (append-only)

---

## 3. DEMO WORKFLOW: Logistics Alert → Mission Response

```
[1] SENSOR / TRIGGER
    └─► Logistics Agent detects critical supply shortage
        Alert created: severity=CRITICAL, type=logistics

[2] ORCHESTRATOR (Digital Chief of Staff)
    └─► Receives alert event
    └─► Creates Mission: "Supply Chain Emergency Response"
    └─► Creates Task queue:
        ├─ Task 1 → Strategic Analyst: assess operational impact
        ├─ Task 2 → Budget Planner: simulate budget scenarios
        ├─ Task 3 → Procurement: find alternative suppliers
        └─ Task 4 → AAR Agent: document everything

[3] STRATEGIC ANALYST AGENT
    └─► Analyzes impact on active missions
    └─► Produces: Impact Assessment Report
    └─► Publishes context: {"impact": "high", "affected_units": [...]}

[4] BUDGET PLANNER AGENT
    └─► Receives context from Strategic Analyst
    └─► Simulates 3 budget scenarios (conservative / moderate / aggressive)
    └─► Produces: Budget Options Matrix

[5] RECOMMENDATION ENGINE
    └─► Orchestrator collects outputs from all agents
    └─► Generates final recommendation with confidence score
    └─► Pushes to UI via WebSocket

[6] AAR AGENT
    └─► Documents entire workflow
    └─► Creates After Action Report with timeline
    └─► Marks audit trail entries
```

---

## 4. SECURITY ARCHITECTURE

- JWT tokens with role-based access control (RBAC)
- Clearance levels: 1 (Public) → 5 (Top Secret)
- All database queries use parameterized statements
- Audit log is append-only (no UPDATE/DELETE)
- Agent outputs are sanitized before storage
- Environment variables for all secrets (never hardcoded)
- HTTPS-only in production (TLS 1.3)
- Rate limiting per IP and per user

---

## 5. TECH STACK

| Layer        | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React 18, TypeScript, Tailwind CSS 3    |
| State       | Zustand                                  |
| Charts      | Recharts                                 |
| Icons       | Lucide React                             |
| Backend     | Node.js 20, Express 5, TypeScript       |
| WebSockets  | ws (native WebSocket library)           |
| Database    | PostgreSQL 16 (Supabase-compatible)     |
| ORM         | Drizzle ORM / raw pg                    |
| AI          | Anthropic Claude API                    |
| Auth        | JWT (jsonwebtoken) + bcrypt             |
| Validation  | Zod                                     |
| Logging     | Winston                                 |
| Dev Tools   | tsx, nodemon, Vite                      |
