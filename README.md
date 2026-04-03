# GenAI Defensa Argentina
## AI-Powered Defense Operating System

Sistema operativo de defensa con agentes de IA para el apoyo a la toma de decisiones militares.

---

## Inicio Rápido

### 1. Requisitos
- Node.js 20+
- PostgreSQL 16 (local o Supabase)
- (Opcional) API Key de Anthropic para IA real

### 2. Instalar dependencias
```bash
npm run install:all
```

### 3. Configurar base de datos

Crear base de datos PostgreSQL:
```sql
CREATE DATABASE defensa_ai;
```

Ejecutar schema:
```bash
psql -U postgres -d defensa_ai -f backend/src/database/schema.sql
```

### 4. Variables de entorno

Editar `backend/.env`:
```
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/defensa_ai
JWT_SECRET=your-secret-key
ANTHROPIC_API_KEY=sk-ant-...  # Opcional - sin esto usa respuestas mock
CORS_ORIGIN=http://localhost:5173
```

### 5. Seed de datos
```bash
npm run db:seed
```

### 6. Ejecutar

Terminal 1 – Backend:
```bash
npm run dev:backend
```

Terminal 2 – Frontend:
```bash
npm run dev:frontend
```

Abrir: http://localhost:5173

**Login demo:** `admin@defensa.mil.ar` / `DefensaAI2024!`

---

## Demo: Flujo de Emergencia Logística

1. Ir a la vista **"Demo Workflow"** en el sidebar
2. Presionar **"INICIAR SIMULACIÓN"**
3. Observar el orquestador coordinando 4 agentes en tiempo real:
   - Analista Estratégico → evalúa impacto
   - Planificador Presupuestal → simula escenarios
   - Asistente de Adquisiciones → busca proveedores
   - Generador AAR → documenta todo

---

## Arquitectura

```
/frontend    React + TypeScript + Tailwind (Command Center UI)
/backend
  /src
    /agents        8 agentes IA (Claude API + mock fallback)
    /orchestrator  Motor de orquestación (Digital Chief of Staff)
    /api/routes    REST API completa
    /websocket     WebSocket tiempo real
    /database      PostgreSQL schema + seed
    /middleware    JWT auth + logging
/docs          Documentación de arquitectura
```

## Agentes IA

| Agente | Función |
|--------|---------|
| Analista Estratégico | Evaluación de impacto y cursos de acción |
| Planificador Presupuestal | Simulación de escenarios financieros |
| Analista Logístico | Monitoreo de cadena de suministro |
| Informe AAR | Documentación post-operación |
| Asistente Adquisiciones | Gestión de proveedores y contratos |
| Investigador OSINT | Inteligencia de fuentes abiertas |
| Recursos Humanos | Gestión de personal y despliegues |
| Documentador Reuniones | Transcripción y extracción de acciones |

## Seguridad

- Autenticación JWT con niveles de habilitación (1-5)
- RBAC: admin / comandante / analista / operador
- Registro de auditoría inmutable (append-only)
- Capa de explicabilidad IA (razonamiento visible)
- Rate limiting, Helmet, CORS configurado
