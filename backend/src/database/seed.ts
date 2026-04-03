import { pool, query } from './db';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function seed(): Promise<void> {
  console.log('[SEED] Starting database seed...');

  // Users
  const passwordHash = await bcrypt.hash('DefensaAI2024!', 12);
  await query(`
    INSERT INTO users (email, password_hash, full_name, rank, unit, clearance_level, role)
    VALUES
      ('admin@defensa.mil.ar', $1, 'General Comandante Admin', 'General de División', 'Comando Operacional Conjunto', 5, 'admin'),
      ('comandante@defensa.mil.ar', $1, 'Coronel Roberto Sánchez', 'Coronel', 'Brigada Mecanizada III', 4, 'commander'),
      ('analista@defensa.mil.ar', $1, 'Mayor Lucía Fernández', 'Mayor', 'División de Inteligencia', 3, 'analyst'),
      ('operador@defensa.mil.ar', $1, 'Sargento Primero Carlos Díaz', 'Sargento Primero', 'Batallón Logístico 1', 2, 'operator')
    ON CONFLICT (email) DO NOTHING
  `, [passwordHash]);
  console.log('[SEED] Users created');

  // Agents
  await query(`
    INSERT INTO agents (name, type, status, description, capabilities, tasks_completed, success_rate)
    VALUES
      ('Planificador Presupuestario', 'budget_planner', 'idle',
       'Analiza impacto financiero y genera escenarios presupuestarios para operaciones de defensa',
       '["Análisis de costos operacionales", "Simulación de escenarios presupuestarios", "Optimización de recursos", "Proyección de gastos", "Evaluación de riesgos financieros"]',
       47, 94.50),
      ('Analista Estratégico', 'strategic_analyst', 'idle',
       'Evalúa situaciones desde perspectiva estratégica e inteligencia operacional',
       '["Análisis de amenazas", "Evaluación de impacto en misiones", "Análisis FODA", "Recomendaciones estratégicas", "Detección de patrones"]',
       63, 91.30),
      ('Documentador de Reuniones', 'meeting_documentation', 'idle',
       'Transcribe, resume y extrae elementos de acción de briefings militares',
       '["Transcripción de reuniones", "Extracción de acciones", "Resúmenes ejecutivos", "Seguimiento de compromisos"]',
       128, 97.80),
      ('Generador de Informes AAR', 'after_action_report', 'idle',
       'Documenta operaciones completadas y genera informes de acción posterior con lecciones aprendidas',
       '["Síntesis de eventos", "Identificación de lecciones aprendidas", "Análisis de efectividad", "Recomendaciones para futuras ops"]',
       34, 98.20),
      ('Asistente de Adquisiciones', 'procurement_assistant', 'idle',
       'Gestiona procesos de adquisición y evalúa proveedores para equipamiento militar',
       '["Evaluación de proveedores", "Análisis de costos", "Gestión de contratos", "Adquisición de emergencia", "Cumplimiento normativo"]',
       89, 88.70),
      ('Investigador OSINT', 'osint_research', 'idle',
       'Recopila y analiza inteligencia de fuentes abiertas para evaluación de amenazas',
       '["Recopilación de OSINT", "Análisis geoespacial", "Monitoreo de redes", "Evaluación de amenazas", "Perfilado de actores"]',
       52, 85.40),
      ('Agente de Recursos Humanos', 'human_resources', 'idle',
       'Gestiona personal, evalúa disponibilidad y planifica despliegues operacionales',
       '["Gestión de personal", "Evaluación de aptitud", "Planificación de despliegue", "Seguimiento de capacitaciones", "Gestión de bajas"]',
       71, 96.10),
      ('Analista Logístico', 'logistics_analyst', 'idle',
       'Monitorea cadena de suministro y capacidad logística de las Fuerzas Armadas',
       '["Monitoreo de inventario", "Análisis de cadena de suministro", "Detección de escasez", "Optimización de rutas", "Planificación de reabastecimiento"]',
       93, 92.40)
    ON CONFLICT DO NOTHING
  `);
  console.log('[SEED] Agents created');

  // Get IDs
  const usersRes = await query<{ id: string; email: string }>('SELECT id, email FROM users LIMIT 4');
  const adminUser = usersRes.rows.find(u => u.email === 'admin@defensa.mil.ar');
  const commander = usersRes.rows.find(u => u.email === 'comandante@defensa.mil.ar');

  // Mission
  await query(`
    INSERT INTO missions (title, description, status, priority, classification, commander_id, start_date, objectives)
    VALUES (
      'Operación Escudo Sur',
      'Operación de defensa territorial en la región sur. Incluye despliegue de unidades mecanizadas y apoyo logístico avanzado.',
      'active', 'high', 'secret', $1, NOW() - INTERVAL '3 days',
      '[
        {"id": "obj-1", "description": "Establecer perímetro de seguridad en zona sur", "status": "completed"},
        {"id": "obj-2", "description": "Desplegar unidades de apoyo logístico", "status": "in_progress"},
        {"id": "obj-3", "description": "Establecer comunicaciones seguras entre puestos", "status": "in_progress"},
        {"id": "obj-4", "description": "Completar evaluación de amenazas de la zona", "status": "pending"}
      ]'::jsonb
    )
    ON CONFLICT DO NOTHING
  `, [commander?.id || adminUser?.id]);

  await query(`
    INSERT INTO missions (title, description, status, priority, classification, objectives)
    VALUES (
      'Ejercicio Interoperabilidad NATO-FFAA',
      'Ejercicio conjunto de interoperabilidad con fuerzas aliadas. Evaluación de capacidades C2.',
      'planning', 'medium', 'confidential',
      '[{"id": "obj-1", "description": "Evaluación de sistemas C2", "status": "pending"},
        {"id": "obj-2", "description": "Ejercicio de comunicaciones conjuntas", "status": "pending"}]'::jsonb
    )
    ON CONFLICT DO NOTHING
  `);
  console.log('[SEED] Missions created');

  // Get mission and agent IDs
  const missionsRes = await query<{ id: string; title: string }>('SELECT id, title FROM missions LIMIT 2');
  const mission = missionsRes.rows[0];
  const agentsRes = await query<{ id: string; type: string }>('SELECT id, type FROM agents');
  const getAgent = (type: string) => agentsRes.rows.find(a => a.type === type);

  // Alerts
  await query(`
    INSERT INTO alerts (mission_id, source, type, severity, title, description, status)
    VALUES
      ($1, 'Sistema de Sensores Logísticos', 'logistics', 'critical',
       'CRÍTICO: Déficit de combustible JP-8 en Base Aérea Sur',
       'Los niveles de combustible JP-8 han caído al 12% de la capacidad. Operaciones aéreas comprometidas en 48hs. Requiere reabastecimiento urgente.',
       'active'),
      ($1, 'Intel Estratégica', 'intelligence', 'high',
       'Actividad inusual detectada en Sector Gamma-7',
       'Sensores de reconocimiento detectaron movimiento vehicular no identificado en coordenadas 45.3°S 67.8°W. Clasificación pendiente.',
       'active'),
      ($1, 'Sistema de RRHH', 'personnel', 'medium',
       'Baja operacional: 3 especialistas en comunicaciones',
       'Tres especialistas en comunicaciones reportaron baja médica simultánea. Capacidad de comunicaciones reducida al 70%.',
       'acknowledged'),
      ($1, 'Control Presupuestario', 'budget', 'medium',
       'Alerta presupuestaria: 78% ejecutado en rubro mantenimiento',
       'El rubro mantenimiento de equipamiento ha alcanzado el 78% del presupuesto anual en el noveno mes. Proyección supera límite autorizado.',
       'active'),
      (NULL, 'OSINT Monitor', 'security', 'low',
       'Publicación en foros abiertos sobre equipamiento militar',
       'Se detectó publicación en foros públicos con información sobre movimientos logísticos. Requiere evaluación de nivel de sensibilidad.',
       'active')
    ON CONFLICT DO NOTHING
  `, [mission?.id]);
  console.log('[SEED] Alerts created');

  // Recommendations
  const strategicAgent = getAgent('strategic_analyst');
  const budgetAgent = getAgent('budget_planner');
  await query(`
    INSERT INTO recommendations (mission_id, generated_by_agent_id, title, content, reasoning, confidence, priority, status)
    VALUES
      ($1, $2,
       'Activar Plan de Reabastecimiento de Emergencia ALFA-3',
       'Se recomienda activar inmediatamente el Plan de Reabastecimiento de Emergencia ALFA-3 para restablecer niveles de combustible JP-8. Coordinar con el Batallón Logístico 1 para transporte prioritario desde Depósito Central.',
       'El nivel crítico de combustible (12%) compromete la capacidad de respuesta aérea en menos de 48 horas. La activación del plan ALFA-3 permite restablecer niveles mínimos operacionales (60%) en 36 horas con un costo estimado de $2.4M.',
       94.50, 'critical', 'pending'),
      ($1, $3,
       'Reasignación presupuestaria del rubro equipamiento a mantenimiento',
       'Reasignar $850,000 del rubro equipamiento no crítico al rubro mantenimiento para cubrir déficit proyectado y evitar paralización de operaciones por falta de mantenimiento preventivo.',
       'El análisis de ejecución presupuestaria muestra que el rubro equipamiento tiene un 45% de saldo no comprometido al Q3, mientras que mantenimiento alcanzará el límite en 3 semanas. La reasignación es técnicamente viable dentro del ejercicio presupuestario vigente.',
       87.30, 'high', 'pending'),
      ($1, $2,
       'Incrementar frecuencia de patrullaje en Sector Gamma-7',
       'Aumentar la frecuencia de patrullaje aéreo no tripulado en Sector Gamma-7 de 2 a 4 vuelos diarios por los próximos 7 días hasta clasificar la actividad detectada.',
       'La actividad vehicular no identificada en Gamma-7 presenta patrones inconsistentes con actividad civil normal. El incremento de vigilancia permitirá clasificar la amenaza sin comprometer otros activos operacionales.',
       78.90, 'high', 'pending')
    ON CONFLICT DO NOTHING
  `, [mission?.id, strategicAgent?.id, budgetAgent?.id]);
  console.log('[SEED] Recommendations created');

  // Sample logs
  await query(`
    INSERT INTO logs (agent_id, mission_id, action, entity_type, reasoning)
    VALUES
      ($1, $3, 'ALERT_ANALYSIS', 'alert', 'Análisis automático de alerta logística ejecutado. Nivel de combustible detectado en 12%. Se activó protocolo de evaluación crítica.'),
      ($2, $3, 'SCENARIO_SIMULATION', 'mission', 'Simulación de 3 escenarios presupuestarios completada. Escenario moderado seleccionado como recomendación principal con costo estimado $2.4M.'),
      ($1, $3, 'THREAT_ASSESSMENT', 'alert', 'Evaluación de amenaza en Sector Gamma-7 iniciada. Patrones de movimiento inconsistentes con actividad civil. Confianza de evaluación: 78.9%.')
    ON CONFLICT DO NOTHING
  `, [strategicAgent?.id, budgetAgent?.id, mission?.id]);
  console.log('[SEED] Logs created');

  console.log('[SEED] Database seeded successfully!');
  console.log('[SEED] Login: admin@defensa.mil.ar / DefensaAI2024!');
  await pool.end();
}

seed().catch((err) => {
  console.error('[SEED] Fatal error:', err);
  process.exit(1);
});
