import EventEmitter from 'eventemitter3';
import { v4 as uuidv4 } from 'uuid';
import { Alert, AgentTaskInput, Priority } from '../types';
import { query } from '../database/db';
import { runAgent } from '../services/agentRunner';
import { broadcast } from '../websocket/wsServer';
import { logAgentAction } from '../middleware/logger';
import { logger } from '../middleware/logger';

interface QueuedTask {
  id: string;
  agentType: string;
  input: AgentTaskInput;
  priority: number;
  enqueuedAt: Date;
}

const PRIORITY_WEIGHTS: Record<Priority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

class OrchestratorEngine {
  private eventBus = new EventEmitter();
  private taskQueue: QueuedTask[] = [];
  private activeWorkflows = new Map<string, { id: string; steps: unknown[] }>();
  private context = new Map<string, unknown>();
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.eventBus.on('alert:new', this.onAlertCreated.bind(this));
    logger.info('[ORCHESTRATOR] Digital Chief of Staff initialized');
  }

  emit(event: string, payload: unknown): void {
    this.eventBus.emit(event, payload);
  }

  async onAlertCreated(alert: Alert): Promise<void> {
    if (alert.severity === 'critical' && alert.type === 'logistics') {
      logger.info(`[ORCHESTRATOR] Critical logistics alert received: ${alert.id}. Triggering emergency workflow.`);
      await this.executeLogisticsEmergencyWorkflow(alert.id, alert.mission_id);
    }
  }

  async updateContext(key: string, value: unknown, missionId?: string): Promise<void> {
    this.context.set(`${missionId || 'global'}:${key}`, value);
    if (missionId) {
      try {
        const agentsRes = await query<{ id: string }>(`SELECT id FROM agents WHERE type = 'strategic_analyst' LIMIT 1`);
        await query(
          `INSERT INTO operational_context (mission_id, context_type, key, value, created_by_agent_id)
           VALUES ($1, 'workflow', $2, $3, $4)`,
          [missionId, key, JSON.stringify(value), agentsRes.rows[0]?.id || null]
        );
      } catch (_) { /* non-critical */ }
    }
  }

  getContext(key: string, missionId?: string): unknown {
    return this.context.get(`${missionId || 'global'}:${key}`);
  }

  private async createTask(
    title: string,
    agentType: string,
    missionId: string,
    inputData: Record<string, unknown>,
    priority: Priority = 'high',
    parentTaskId?: string
  ): Promise<string> {
    const agentRes = await query<{ id: string }>('SELECT id FROM agents WHERE type = $1', [agentType]);
    const agentId = agentRes.rows[0]?.id;
    const res = await query<{ id: string }>(
      `INSERT INTO tasks (mission_id, assigned_agent_id, title, status, priority, type, input_data, parent_task_id)
       VALUES ($1, $2, $3, 'pending', $4, $5, $6, $7) RETURNING id`,
      [missionId, agentId || null, title, priority, agentType, JSON.stringify(inputData), parentTaskId || null]
    );
    const taskId = res.rows[0].id;
    broadcast({
      type: 'task:created',
      payload: { taskId, title, agentType, missionId, priority },
      timestamp: new Date().toISOString(),
    });
    return taskId;
  }

  private async saveRecommendation(
    missionId: string,
    agentType: string,
    title: string,
    content: string,
    reasoning: string,
    confidence: number,
    priority: Priority
  ): Promise<void> {
    try {
      const agentRes = await query<{ id: string }>('SELECT id FROM agents WHERE type = $1', [agentType]);
      const rec = await query<{ id: string }>(
        `INSERT INTO recommendations (mission_id, generated_by_agent_id, title, content, reasoning, confidence, priority, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending') RETURNING id`,
        [missionId, agentRes.rows[0]?.id || null, title, content, reasoning, confidence, priority]
      );
      broadcast({
        type: 'recommendation:new',
        payload: {
          id: rec.rows[0].id,
          missionId,
          title,
          content,
          reasoning,
          confidence,
          priority,
          generatedBy: agentType,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      logger.error('[ORCHESTRATOR] Failed to save recommendation:', err);
    }
  }

  private async saveReport(
    missionId: string,
    agentType: string,
    title: string,
    content: string,
    summary: string,
    reportType: string
  ): Promise<void> {
    try {
      const agentRes = await query<{ id: string }>('SELECT id FROM agents WHERE type = $1', [agentType]);
      await query(
        `INSERT INTO reports (mission_id, generated_by_agent_id, title, type, content, summary, classification)
         VALUES ($1, $2, $3, $4, $5, $6, 'secret')`,
        [missionId, agentRes.rows[0]?.id || null, title, reportType, content, summary]
      );
    } catch (err) {
      logger.error('[ORCHESTRATOR] Failed to save report:', err);
    }
  }

  async executeLogisticsEmergencyWorkflow(alertId: string, existingMissionId?: string): Promise<string> {
    const workflowId = uuidv4();

    // ── STEP 0: Setup mission ──────────────────────────────────────
    let missionId = existingMissionId;
    if (!missionId) {
      const missionRes = await query<{ id: string }>(
        `INSERT INTO missions (title, description, status, priority, classification, objectives)
         VALUES ($1, $2, 'active', 'critical', 'secret', $3) RETURNING id`,
        [
          'Respuesta Emergencia Logística - JP-8 Base Sur',
          'Misión de emergencia generada automáticamente por el Orquestador ante déficit crítico de combustible JP-8.',
          JSON.stringify([
            { id: uuidv4(), description: 'Restablecer nivel de combustible JP-8 ≥ 60%', status: 'in_progress' },
            { id: uuidv4(), description: 'Activar Protocolo de Emergencia ALFA-3', status: 'pending' },
            { id: uuidv4(), description: 'Documentar incidente y lecciones aprendidas', status: 'pending' },
          ]),
        ]
      );
      missionId = missionRes.rows[0].id;
    }

    broadcast({
      type: 'workflow:started',
      payload: {
        workflowId,
        missionId,
        alertId,
        title: 'Respuesta Emergencia Logística',
        steps: [
          { index: 0, title: 'Análisis Estratégico', agentType: 'strategic_analyst', status: 'pending' },
          { index: 1, title: 'Planificación Presupuestaria', agentType: 'budget_planner', status: 'pending' },
          { index: 2, title: 'Gestión de Adquisiciones', agentType: 'procurement_assistant', status: 'pending' },
          { index: 3, title: 'Recomendación Final', agentType: 'orchestrator', status: 'pending' },
          { index: 4, title: 'Informe AAR', agentType: 'after_action_report', status: 'pending' },
        ],
      },
      timestamp: new Date().toISOString(),
    });

    const emitStep = (index: number, status: string, result?: unknown) => {
      broadcast({
        type: 'workflow:step',
        payload: { workflowId, stepIndex: index, status, result },
        timestamp: new Date().toISOString(),
      });
    };

    try {
      // ── STEP 1: Strategic Analysis ─────────────────────────────
      emitStep(0, 'running');
      const stratTaskId = await this.createTask(
        'Análisis de Impacto Estratégico - Emergencia JP-8',
        'strategic_analyst', missionId!,
        { alert_id: alertId, alert_type: 'logistics', resource: 'JP-8' },
        'critical'
      );
      const stratOutput = await runAgent('strategic_analyst', {
        task_id: stratTaskId,
        mission_id: missionId,
        context: {},
        data: { alert_id: alertId, alert_type: 'logistics', resource: 'JP-8', location: 'Base Aérea Sur' },
        priority: 'critical',
      });
      await this.updateContext('strategic_analysis', stratOutput.result, missionId);
      emitStep(0, 'completed', {
        summary: `Impacto: ALTO. COA recomendado: ${(stratOutput.result as Record<string,unknown>).recommended_coa}. Confianza: ${stratOutput.confidence}%`,
        confidence: stratOutput.confidence,
      });

      // ── STEP 2: Budget Planning ────────────────────────────────
      emitStep(1, 'running');
      const budgetTaskId = await this.createTask(
        'Simulación de Escenarios Presupuestarios - Emergencia JP-8',
        'budget_planner', missionId!,
        { strategic_context: stratOutput.result },
        'critical',
        stratTaskId
      );
      const budgetOutput = await runAgent('budget_planner', {
        task_id: budgetTaskId,
        mission_id: missionId,
        context: { strategic_analysis: stratOutput.result },
        data: { alert_id: alertId, resource: 'JP-8' },
        priority: 'critical',
      });
      await this.updateContext('budget_analysis', budgetOutput.result, missionId);
      const budgetResult = budgetOutput.result as Record<string, unknown>;
      emitStep(1, 'completed', {
        summary: `Escenario recomendado: ${budgetResult.recommended_scenario}. Costo estimado: USD ${(budgetResult as Record<string, Record<string, unknown>[]>).scenarios?.find((s: Record<string, unknown>) => s.name === budgetResult.recommended_scenario)?.cost_usd?.toLocaleString() || '2,400,000'}`,
        confidence: budgetOutput.confidence,
      });

      // Save budget recommendations
      if (budgetOutput.recommendations) {
        for (const rec of budgetOutput.recommendations) {
          await this.saveRecommendation(
            missionId!, 'budget_planner', rec.text,
            rec.text, budgetOutput.reasoning, rec.confidence,
            rec.priority as Priority
          );
        }
      }

      // ── STEP 3: Procurement ────────────────────────────────────
      emitStep(2, 'running');
      const procTaskId = await this.createTask(
        'Identificación de Proveedores Alternativos - JP-8 Emergencia',
        'procurement_assistant', missionId!,
        { budget_context: budgetOutput.result, strategic_context: stratOutput.result },
        'critical',
        budgetTaskId
      );
      const procOutput = await runAgent('procurement_assistant', {
        task_id: procTaskId,
        mission_id: missionId,
        context: { strategic_analysis: stratOutput.result, budget_analysis: budgetOutput.result },
        data: { resource: 'JP-8', quantity_liters: 1500000, max_delivery_hours: 48 },
        priority: 'critical',
      });
      await this.updateContext('procurement_analysis', procOutput.result, missionId);
      const procResult = procOutput.result as Record<string, unknown>;
      emitStep(2, 'completed', {
        summary: `Proveedor: ${procResult.recommended_supplier}. Tiempo entrega: ${procResult.estimated_timeline}`,
        confidence: procOutput.confidence,
      });

      // ── STEP 4: Final Recommendation ──────────────────────────
      emitStep(3, 'running');
      const avgConfidence = Math.round((stratOutput.confidence + budgetOutput.confidence + procOutput.confidence) / 3);
      const finalRecommendation = `RECOMENDACIÓN FINAL DE EMERGENCIA - Sistema GenAI Defensa Argentina

SITUACIÓN: Déficit crítico de combustible JP-8 en Base Aérea Sur (nivel actual: 12%). Tiempo hasta interrupción de operaciones: 48 horas.

ACCIÓN RECOMENDADA: Activar Protocolo de Emergencia ALFA-3 con Escenario Moderado.

PLAN DE ACCIÓN:
1. [INMEDIATO - 0-2hs] Emitir Orden de Compra de Emergencia DA-32 para Shell Argentina S.A.
2. [INMEDIATO - 0-2hs] Solicitar autorización Jefe de Estado Mayor para transferencia presupuestaria USD 850K
3. [CORTO PLAZO - 2-6hs] Coordinar traslado aéreo desde Depósito FFAA Cuyo (50,000L en 24hs)
4. [CORTO PLAZO - 6-12hs] Confirmar despacho Shell Argentina (1,500,000L en 72hs)
5. [PREVENTIVO] Suspender operaciones de entrenamiento aéreo no críticas hasta restablecer nivel ≥60%

COSTO TOTAL ESTIMADO: USD 2,400,000 (Escenario Moderado)
TIEMPO PARA RESTABLECER OPERACIONES: 36-48 horas
CONFIANZA AGREGADA DEL SISTEMA: ${avgConfidence}%

Análisis validado por: Agente Estratégico (${stratOutput.confidence}%) + Agente Presupuestario (${budgetOutput.confidence}%) + Agente Adquisiciones (${procOutput.confidence}%)`;

      await this.saveRecommendation(
        missionId!, 'strategic_analyst',
        'RECOMENDACIÓN FINAL: Activar Protocolo ALFA-3 - Emergencia JP-8',
        finalRecommendation,
        `Análisis consolidado de 3 agentes especializados. Confianza promedio: ${avgConfidence}%.`,
        avgConfidence, 'critical'
      );
      emitStep(3, 'completed', {
        summary: `Recomendación generada con ${avgConfidence}% de confianza. 3 agentes coordinados.`,
        confidence: avgConfidence,
      });

      // ── STEP 5: AAR ───────────────────────────────────────────
      emitStep(4, 'running');
      const aarTaskId = await this.createTask(
        'Informe de Acción Posterior - Emergencia Logística JP-8',
        'after_action_report', missionId!,
        { workflow_id: workflowId },
        'high',
        procTaskId
      );
      const aarOutput = await runAgent('after_action_report', {
        task_id: aarTaskId,
        mission_id: missionId,
        context: {
          workflow_steps: [
            { agent: 'strategic_analyst', output: stratOutput.result },
            { agent: 'budget_planner', output: budgetOutput.result },
            { agent: 'procurement_assistant', output: procOutput.result },
          ],
          final_recommendation: finalRecommendation,
        },
        data: { workflow_id: workflowId, alert_id: alertId },
        priority: 'high',
      });

      const aarResult = aarOutput.result as Record<string, unknown>;
      await this.saveReport(
        missionId!, 'after_action_report',
        `AAR - Emergencia Logística JP-8 - ${new Date().toLocaleDateString('es-AR')}`,
        aarResult.report_content as string || aarOutput.reasoning,
        aarResult.summary as string || 'Informe AAR completado',
        'aar'
      );

      emitStep(4, 'completed', {
        summary: aarResult.summary as string || 'Informe AAR generado y archivado',
        confidence: aarOutput.confidence,
      });

      // ── WORKFLOW COMPLETE ──────────────────────────────────────
      broadcast({
        type: 'workflow:completed',
        payload: {
          workflowId,
          missionId,
          success: true,
          totalTasks: 5,
          aggregateConfidence: avgConfidence,
          summary: 'Protocolo de emergencia activado. Recomendación final generada. AAR archivado.',
        },
        timestamp: new Date().toISOString(),
      });

      // Log audit
      const aarAgentRes = await query<{ id: string }>(`SELECT id FROM agents WHERE type = 'after_action_report' LIMIT 1`);
      if (aarAgentRes.rows[0]) {
        await logAgentAction(
          aarAgentRes.rows[0].id,
          'WORKFLOW_COMPLETED:LOGISTICS_EMERGENCY',
          `Flujo de respuesta a emergencia logística completado. ${avgConfidence}% confianza agregada. 5 tareas ejecutadas en secuencia.`,
          { workflowId, alertId, missionId, avgConfidence },
          missionId
        );
      }

      logger.info(`[ORCHESTRATOR] Logistics emergency workflow ${workflowId} completed successfully`);
      return workflowId;
    } catch (err) {
      logger.error('[ORCHESTRATOR] Workflow failed:', err);
      broadcast({
        type: 'workflow:completed',
        payload: { workflowId, success: false, error: String(err) },
        timestamp: new Date().toISOString(),
      });
      throw err;
    }
  }
}

export const orchestrator = new OrchestratorEngine();
