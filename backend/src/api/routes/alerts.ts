import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';
import { broadcast } from '../../websocket/wsServer';
import { orchestrator } from '../../orchestrator';
import { Alert } from '../../types';
import { LogisticsAnalystAgent } from '../../agents/logistics-analyst';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
router.use(authenticate);
const logisticsAgent = new LogisticsAnalystAgent();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, severity, type } = req.query;
    let sql = `SELECT a.*, m.title as mission_title FROM alerts a
               LEFT JOIN missions m ON a.mission_id = m.id WHERE 1=1`;
    const params: unknown[] = [];
    if (status) { params.push(status); sql += ` AND a.status = $${params.length}`; }
    if (severity) { params.push(severity); sql += ` AND a.severity = $${params.length}`; }
    if (type) { params.push(type); sql += ` AND a.type = $${params.length}`; }
    sql += ' ORDER BY a.created_at DESC LIMIT 100';
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM alerts WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Alerta no encontrada' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

const createSchema = z.object({
  source: z.string().default('manual'),
  type: z.enum(['logistics', 'security', 'personnel', 'equipment', 'budget', 'intelligence']),
  severity: z.enum(['critical', 'high', 'medium', 'low', 'info']),
  title: z.string().min(1),
  description: z.string().optional(),
  mission_id: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).default({}),
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, errors: parsed.error.errors }); return; }
  try {
    const { source, type, severity, title, description, mission_id, metadata } = parsed.data;
    const result = await query<Alert>(
      `INSERT INTO alerts (source, type, severity, title, description, status, mission_id, metadata)
       VALUES ($1, $2, $3, $4, $5, 'active', $6, $7) RETURNING *`,
      [source, type, severity, title, description, mission_id || null, JSON.stringify(metadata)]
    );
    const alert = result.rows[0];
    broadcast({ type: 'alert:new', payload: alert, timestamp: new Date().toISOString() });

    // Trigger orchestrator for critical alerts
    if (severity === 'critical') {
      orchestrator.emit('alert:new', alert);
    }
    res.status(201).json({ success: true, data: alert });
  } catch {
    res.status(500).json({ success: false, message: 'Error al crear alerta' });
  }
});

router.patch('/:id/acknowledge', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE alerts SET status = 'acknowledged', acknowledged_by = $1, acknowledged_at = NOW()
       WHERE id = $2 RETURNING *`,
      [req.user!.userId, req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Alerta no encontrada' }); return; }
    broadcast({ type: 'alert:updated', payload: result.rows[0], timestamp: new Date().toISOString() });
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.patch('/:id/resolve', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE alerts SET status = 'resolved', resolved_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Alerta no encontrada' }); return; }
    broadcast({ type: 'alert:updated', payload: result.rows[0], timestamp: new Date().toISOString() });
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

// Demo: simulate the full logistics emergency scenario
router.post('/simulate/logistics', async (req: Request, res: Response): Promise<void> => {
  try {
    // Get or create mission
    let missionId: string;
    const missionRes = await query<{ id: string }>(
      `SELECT id FROM missions WHERE status = 'active' ORDER BY created_at DESC LIMIT 1`
    );
    if (missionRes.rows[0]) {
      missionId = missionRes.rows[0].id;
    } else {
      const newMission = await query<{ id: string }>(
        `INSERT INTO missions (title, description, status, priority, classification, objectives)
         VALUES ('Operación Escudo Sur', 'Operación activa de defensa territorial', 'active', 'high', 'secret', '[]'::jsonb)
         RETURNING id`
      );
      missionId = newMission.rows[0].id;
    }

    // Create alert
    const alertData = await (logisticsAgent as InstanceType<typeof LogisticsAnalystAgent>).simulateLogisticsAlert();
    const alertResult = await query<Alert>(
      `INSERT INTO alerts (id, mission_id, source, type, severity, title, description, status, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'active', $8) RETURNING *`,
      [
        alertData.id || uuidv4(),
        missionId,
        alertData.source,
        alertData.type,
        alertData.severity,
        alertData.title,
        alertData.description,
        JSON.stringify(alertData.metadata),
      ]
    );
    const alert = alertResult.rows[0];

    broadcast({ type: 'alert:new', payload: alert, timestamp: new Date().toISOString() });

    // Trigger full workflow async
    orchestrator.executeLogisticsEmergencyWorkflow(alert.id, missionId)
      .catch(err => console.error('Workflow error:', err));

    res.json({
      success: true,
      message: 'Simulación de emergencia logística iniciada. Orquestador activado.',
      data: { alert_id: alert.id, mission_id: missionId },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error al simular escenario' });
  }
});

export default router;
