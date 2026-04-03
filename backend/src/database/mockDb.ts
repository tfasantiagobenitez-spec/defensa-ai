/**
 * In-memory mock database for running without PostgreSQL.
 * Used when DATABASE_URL is not set or connection fails.
 */
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

// ── seed data ─────────────────────────────────────────────────────────────────

const adminId = uuidv4();
const commanderId = uuidv4();
const analystId = uuidv4();

const agentIds: Record<string, string> = {
  budget_planner: uuidv4(),
  strategic_analyst: uuidv4(),
  meeting_documentation: uuidv4(),
  after_action_report: uuidv4(),
  procurement_assistant: uuidv4(),
  osint_research: uuidv4(),
  human_resources: uuidv4(),
  logistics_analyst: uuidv4(),
};

const missionId1 = uuidv4();
const missionId2 = uuidv4();

const now = new Date().toISOString();
const yesterday = new Date(Date.now() - 86400000).toISOString();
const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString();

const passwordHash = bcrypt.hashSync('DefensaAI2024!', 10);

export const tables: Record<string, unknown[]> = {
  users: [
    { id: adminId, email: 'admin@defensa.mil.ar', password_hash: passwordHash, full_name: 'General Comandante Admin', rank: 'General de División', unit: 'Comando Operacional Conjunto', clearance_level: 5, role: 'admin', is_active: true, created_at: threeDaysAgo, updated_at: now, last_login: null },
    { id: commanderId, email: 'comandante@defensa.mil.ar', password_hash: passwordHash, full_name: 'Coronel Roberto Sánchez', rank: 'Coronel', unit: 'Brigada Mecanizada III', clearance_level: 4, role: 'commander', is_active: true, created_at: threeDaysAgo, updated_at: now, last_login: null },
    { id: analystId, email: 'analista@defensa.mil.ar', password_hash: passwordHash, full_name: 'Mayor Lucía Fernández', rank: 'Mayor', unit: 'División de Inteligencia', clearance_level: 3, role: 'analyst', is_active: true, created_at: threeDaysAgo, updated_at: now, last_login: null },
  ],

  agents: [
    { id: agentIds.budget_planner, name: 'Planificador Presupuestario', type: 'budget_planner', status: 'idle', description: 'Analiza impacto financiero y genera escenarios presupuestarios', capabilities: ['Análisis de costos', 'Simulación de escenarios', 'Optimización de recursos'], last_active: yesterday, tasks_completed: 47, success_rate: 94.5, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.strategic_analyst, name: 'Analista Estratégico', type: 'strategic_analyst', status: 'idle', description: 'Evalúa situaciones desde perspectiva estratégica operacional', capabilities: ['Análisis de amenazas', 'Evaluación de impacto', 'Análisis FODA'], last_active: yesterday, tasks_completed: 63, success_rate: 91.3, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.meeting_documentation, name: 'Documentador de Reuniones', type: 'meeting_documentation', status: 'idle', description: 'Transcribe y extrae elementos de acción de briefings', capabilities: ['Transcripción', 'Extracción de acciones', 'Resúmenes ejecutivos'], last_active: yesterday, tasks_completed: 128, success_rate: 97.8, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.after_action_report, name: 'Generador de Informes AAR', type: 'after_action_report', status: 'idle', description: 'Genera informes de acción posterior con lecciones aprendidas', capabilities: ['Síntesis de eventos', 'Lecciones aprendidas', 'Análisis de efectividad'], last_active: yesterday, tasks_completed: 34, success_rate: 98.2, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.procurement_assistant, name: 'Asistente de Adquisiciones', type: 'procurement_assistant', status: 'idle', description: 'Gestiona adquisiciones y evalúa proveedores de defensa', capabilities: ['Evaluación de proveedores', 'Contratos de emergencia', 'Análisis de costos'], last_active: yesterday, tasks_completed: 89, success_rate: 88.7, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.osint_research, name: 'Investigador OSINT', type: 'osint_research', status: 'idle', description: 'Recopila inteligencia de fuentes abiertas', capabilities: ['OSINT', 'Análisis geoespacial', 'Evaluación de amenazas'], last_active: yesterday, tasks_completed: 52, success_rate: 85.4, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.human_resources, name: 'Agente de Recursos Humanos', type: 'human_resources', status: 'idle', description: 'Gestiona personal y planifica despliegues operacionales', capabilities: ['Gestión de personal', 'Planificación de despliegue', 'Evaluación de aptitud'], last_active: yesterday, tasks_completed: 71, success_rate: 96.1, created_at: threeDaysAgo, updated_at: now },
    { id: agentIds.logistics_analyst, name: 'Analista Logístico', type: 'logistics_analyst', status: 'idle', description: 'Monitorea cadena de suministro de las Fuerzas Armadas', capabilities: ['Monitoreo de inventario', 'Cadena de suministro', 'Planificación de reabastecimiento'], last_active: yesterday, tasks_completed: 93, success_rate: 92.4, created_at: threeDaysAgo, updated_at: now },
  ],

  missions: [
    { id: missionId1, title: 'Operación Escudo Sur', description: 'Operación de defensa territorial en la región sur. Incluye despliegue de unidades mecanizadas y apoyo logístico avanzado.', status: 'active', priority: 'high', classification: 'secret', commander_id: commanderId, start_date: threeDaysAgo, end_date: null, objectives: [{ id: uuidv4(), description: 'Establecer perímetro de seguridad en zona sur', status: 'completed' }, { id: uuidv4(), description: 'Desplegar unidades de apoyo logístico', status: 'in_progress' }, { id: uuidv4(), description: 'Establecer comunicaciones seguras entre puestos', status: 'in_progress' }, { id: uuidv4(), description: 'Completar evaluación de amenazas de la zona', status: 'pending' }], metadata: {}, created_at: threeDaysAgo, updated_at: now },
    { id: missionId2, title: 'Ejercicio Interoperabilidad NATO-FFAA', description: 'Ejercicio conjunto de interoperabilidad con fuerzas aliadas. Evaluación de capacidades C2.', status: 'planning', priority: 'medium', classification: 'confidential', commander_id: null, start_date: null, end_date: null, objectives: [{ id: uuidv4(), description: 'Evaluación de sistemas C2', status: 'pending' }, { id: uuidv4(), description: 'Ejercicio de comunicaciones conjuntas', status: 'pending' }], metadata: {}, created_at: yesterday, updated_at: now },
  ],

  alerts: [
    { id: uuidv4(), mission_id: missionId1, source: 'Sistema de Sensores Logísticos', type: 'logistics', severity: 'critical', title: 'CRÍTICO: Déficit de combustible JP-8 en Base Aérea Sur', description: 'Los niveles de combustible JP-8 han caído al 12% de la capacidad operacional. Con el consumo promedio actual, las operaciones aéreas quedarán comprometidas en menos de 48 horas. Se requiere acción inmediata.', status: 'active', acknowledged_by: null, acknowledged_at: null, resolved_at: null, metadata: { resource: 'JP-8', current_level_pct: 12, estimated_hours_remaining: 48 }, created_at: now, updated_at: now },
    { id: uuidv4(), mission_id: missionId1, source: 'Intel Estratégica', type: 'intelligence', severity: 'high', title: 'Actividad inusual detectada en Sector Gamma-7', description: 'Sensores de reconocimiento detectaron movimiento vehicular no identificado en coordenadas 45.3°S 67.8°W. Clasificación pendiente.', status: 'active', acknowledged_by: null, acknowledged_at: null, resolved_at: null, metadata: {}, created_at: yesterday, updated_at: now },
    { id: uuidv4(), mission_id: missionId1, source: 'Sistema de RRHH', type: 'personnel', severity: 'medium', title: 'Baja operacional: 3 especialistas en comunicaciones', description: 'Tres especialistas en comunicaciones reportaron baja médica simultánea. Capacidad reducida al 70%.', status: 'acknowledged', acknowledged_by: adminId, acknowledged_at: yesterday, resolved_at: null, metadata: {}, created_at: yesterday, updated_at: now },
    { id: uuidv4(), mission_id: missionId1, source: 'Control Presupuestario', type: 'budget', severity: 'medium', title: 'Alerta presupuestaria: 78% ejecutado en rubro mantenimiento', description: 'El rubro mantenimiento de equipamiento ha alcanzado el 78% del presupuesto anual en el noveno mes.', status: 'active', acknowledged_by: null, acknowledged_at: null, resolved_at: null, metadata: {}, created_at: yesterday, updated_at: now },
    { id: uuidv4(), mission_id: null, source: 'OSINT Monitor', type: 'security', severity: 'low', title: 'Publicación en foros abiertos sobre equipamiento militar', description: 'Se detectó publicación en foros públicos con información sobre movimientos logísticos.', status: 'active', acknowledged_by: null, acknowledged_at: null, resolved_at: null, metadata: {}, created_at: yesterday, updated_at: now },
  ],

  tasks: [] as unknown[],

  recommendations: [
    { id: uuidv4(), mission_id: missionId1, generated_by_agent_id: agentIds.strategic_analyst, title: 'Activar Plan de Reabastecimiento de Emergencia ALFA-3', content: 'Se recomienda activar inmediatamente el Plan de Reabastecimiento de Emergencia ALFA-3 para restablecer niveles de combustible JP-8. Coordinar con el Batallón Logístico 1 para transporte prioritario desde Depósito Central.', reasoning: 'El nivel crítico de combustible (12%) compromete la capacidad de respuesta aérea en menos de 48 horas. La activación del plan ALFA-3 permite restablecer niveles mínimos operacionales (60%) en 36 horas con un costo estimado de USD 2.4M.', confidence: 94.5, priority: 'critical', status: 'pending', approved_by: null, approved_at: null, created_at: now, agent_name: 'Analista Estratégico' },
    { id: uuidv4(), mission_id: missionId1, generated_by_agent_id: agentIds.budget_planner, title: 'Reasignación presupuestaria del rubro equipamiento a mantenimiento', content: 'Reasignar $850,000 del rubro equipamiento no crítico al rubro mantenimiento para cubrir déficit proyectado.', reasoning: 'El análisis de ejecución presupuestaria muestra que el rubro equipamiento tiene un 45% de saldo no comprometido al Q3, mientras que mantenimiento alcanzará el límite en 3 semanas.', confidence: 87.3, priority: 'high', status: 'pending', approved_by: null, approved_at: null, created_at: yesterday, agent_name: 'Planificador Presupuestario' },
    { id: uuidv4(), mission_id: missionId1, generated_by_agent_id: agentIds.strategic_analyst, title: 'Incrementar frecuencia de patrullaje en Sector Gamma-7', content: 'Aumentar la frecuencia de patrullaje aéreo no tripulado en Sector Gamma-7 de 2 a 4 vuelos diarios por los próximos 7 días.', reasoning: 'La actividad vehicular no identificada en Gamma-7 presenta patrones inconsistentes con actividad civil normal.', confidence: 78.9, priority: 'high', status: 'pending', approved_by: null, approved_at: null, created_at: yesterday, agent_name: 'Analista Estratégico' },
  ],

  reports: [] as unknown[],

  logs: [
    { id: uuidv4(), user_id: null, agent_id: agentIds.strategic_analyst, mission_id: missionId1, task_id: null, action: 'ALERT_ANALYSIS', entity_type: 'alert', entity_id: null, details: { confidence: 91 }, reasoning: 'Análisis automático de alerta logística ejecutado. Nivel de combustible detectado en 12%. Se activó protocolo de evaluación crítica.', ip_address: null, created_at: now, agent_name: 'Analista Estratégico', agent_type: 'strategic_analyst', user_name: null, user_rank: null },
    { id: uuidv4(), user_id: null, agent_id: agentIds.budget_planner, mission_id: missionId1, task_id: null, action: 'SCENARIO_SIMULATION', entity_type: 'mission', entity_id: null, details: { scenarios: 3, recommended: 'Moderado' }, reasoning: 'Simulación de 3 escenarios presupuestarios completada. Escenario Moderado seleccionado como recomendación principal con costo estimado USD 2.4M.', ip_address: null, created_at: yesterday, agent_name: 'Planificador Presupuestario', agent_type: 'budget_planner', user_name: null, user_rank: null },
  ],

  conversation_messages: [] as unknown[],
  conversation_facts: [] as unknown[],
  operational_context: [] as unknown[],
};

// ── query engine ──────────────────────────────────────────────────────────────
export function mockQuery(text: string, params: unknown[] = []): { rows: unknown[] } {
  const t = text.trim().toUpperCase();

  // Helpers
  const getTable = (name: string): unknown[] => tables[name] || [];

  // INSERT ... RETURNING *
  if (t.startsWith('INSERT INTO')) {
    const tableMatch = text.match(/INSERT INTO (\w+)/i);
    if (!tableMatch) return { rows: [] };
    const tableName = tableMatch[1].toLowerCase();
    const tbl = getTable(tableName);
    // Build a minimal object from params
    const newRow: Record<string, unknown> = {
      id: uuidv4(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    // Try to parse columns from the INSERT statement
    const colMatch = text.match(/\(([^)]+)\)\s+VALUES/i);
    if (colMatch) {
      const cols = colMatch[1].split(',').map(c => c.trim());
      cols.forEach((col, i) => {
        if (params[i] !== undefined) {
          try { newRow[col] = typeof params[i] === 'string' && (params[i] as string).startsWith('{') ? JSON.parse(params[i] as string) : params[i]; }
          catch { newRow[col] = params[i]; }
        }
      });
    }
    tbl.push(newRow);
    return { rows: [newRow] };
  }

  // UPDATE
  if (t.startsWith('UPDATE')) {
    const tableMatch = text.match(/UPDATE (\w+)/i);
    if (!tableMatch) return { rows: [] };
    const tableName = tableMatch[1].toLowerCase();
    const tbl = getTable(tableName) as Record<string, unknown>[];
    // Find row by last param (usually the id)
    const idParam = params[params.length - 1];
    const row = tbl.find(r => r.id === idParam);
    if (row) {
      row.updated_at = new Date().toISOString();
      // Apply set clauses from params (simplified)
      const setMatch = text.match(/SET (.+) WHERE/is);
      if (setMatch) {
        const sets = setMatch[1].split(',');
        sets.forEach((s, i) => {
          const col = s.split('=')[0].trim().toLowerCase();
          if (col !== 'updated_at' && params[i] !== undefined) {
            row[col] = params[i];
          }
        });
      }
    }
    return { rows: row ? [row] : [] };
  }

  // DELETE
  if (t.startsWith('DELETE FROM')) {
    return { rows: [] };
  }

  // SELECT NOW()
  if (t.includes('NOW()') && t.includes('AS NOW')) {
    return { rows: [{ now: new Date().toISOString() }] };
  }

  // SELECT COUNT
  if (t.includes('COUNT(*)')) {
    if (t.includes('FROM LOGS')) return { rows: [{ total: String(getTable('logs').length) }] };
    if (t.includes('FROM AGENTS')) return { rows: [{ total: String(getTable('agents').length), idle: '8', processing: '0', errors: '0', total_tasks: '477', avg_success_rate: '93.1' }] };
    return { rows: [{ total: '0' }] };
  }

  // SELECT from specific tables (handles aliases: FROM recommendations r, FROM logs l, etc.)
  const selectTableMatch = text.match(/FROM (\w+)\s*(?:\w\s+)?(?:LEFT|INNER|JOIN|WHERE|ORDER|LIMIT|$)/i);
  if (selectTableMatch) {
    const tableName = selectTableMatch[1].toLowerCase();
    let rows = [...getTable(tableName)] as Record<string, unknown>[];

    // Basic WHERE id = $1
    const whereIdMatch = text.match(/WHERE\s+(?:\w+\.)?id\s*=\s*\$1/i);
    if (whereIdMatch && params[0]) {
      rows = rows.filter(r => r.id === params[0]);
    }

    // WHERE type = $1
    const whereTypeMatch = text.match(/WHERE\s+(?:\w+\.)?type\s*=\s*\$1/i);
    if (whereTypeMatch && params[0]) {
      rows = rows.filter(r => r.type === params[0]);
    }

    // WHERE email = $1
    if (t.includes('WHERE EMAIL') && params[0]) {
      rows = rows.filter(r => r.email === params[0]);
    }

    // WHERE agent_id or assigned_agent_id
    if ((t.includes('ASSIGNED_AGENT_ID') || t.includes('AGENT_ID')) && params[0]) {
      rows = rows.filter(r => r.assigned_agent_id === params[0] || r.agent_id === params[0]);
    }

    // WHERE mission_id
    if (t.includes('MISSION_ID') && params[0]) {
      rows = rows.filter(r => r.mission_id === params[0]);
    }

    // WHERE status filters
    if (t.includes("STATUS = 'ACTIVE'") || text.includes("status = 'active'")) {
      rows = rows.filter(r => r.status === 'active');
    }

    // LIMIT
    const limitMatch = text.match(/LIMIT\s+(\d+)/i);
    if (limitMatch) rows = rows.slice(0, parseInt(limitMatch[1]));

    // Offset
    const offsetMatch = text.match(/OFFSET\s+\$\d+/i);
    if (offsetMatch && params.length >= 2) {
      const offset = parseInt(params[params.length - 1] as string) || 0;
      rows = rows.slice(offset);
    }

    // Join agent_name for tasks/logs/recommendations
    if (t.includes('A.NAME AS AGENT_NAME') || t.includes('AGENT_NAME')) {
      rows = rows.map(r => ({
        ...r,
        agent_name: r.agent_name || getTable('agents').find((a: unknown) => (a as Record<string,unknown>).id === r.agent_id || (a as Record<string,unknown>).id === r.generated_by_agent_id || (a as Record<string,unknown>).id === r.assigned_agent_id) ? ((getTable('agents').find((a: unknown) => (a as Record<string,unknown>).id === r.agent_id || (a as Record<string,unknown>).id === r.generated_by_agent_id || (a as Record<string,unknown>).id === r.assigned_agent_id) as Record<string, unknown>)?.name) : null,
        mission_title: r.mission_title || (r.mission_id ? (getTable('missions').find((m: unknown) => (m as Record<string,unknown>).id === r.mission_id) as Record<string, unknown>)?.title : null),
      }));
    }

    // ORDER BY created_at DESC (default)
    if (t.includes('ORDER BY') && t.includes('DESC')) {
      rows.sort((a, b) => new Date(b.created_at as string).getTime() - new Date(a.created_at as string).getTime());
    }

    return { rows };
  }

  // Stats queries
  if (t.includes('SUM(CASE WHEN STATUS')) {
    const agents = getTable('agents') as Record<string, unknown>[];
    return { rows: [{
      total: String(agents.length),
      idle: String(agents.filter(a => a.status === 'idle').length),
      processing: String(agents.filter(a => a.status === 'processing').length),
      errors: String(agents.filter(a => a.status === 'error').length),
      total_tasks: String(agents.reduce((s, a) => s + (Number(a.tasks_completed) || 0), 0)),
      avg_success_rate: String((agents.reduce((s, a) => s + (Number(a.success_rate) || 0), 0) / agents.length).toFixed(2)),
    }]};
  }

  return { rows: [] };
}

export let useMockDb = false;

export function enableMockDb(): void {
  useMockDb = true;
  console.log('[DB] Running in DEMO MODE (in-memory database)');
}
