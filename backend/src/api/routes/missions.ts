import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';
import { orchestrator } from '../../orchestrator';

const router = Router();
router.use(authenticate);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, priority } = req.query;
    let sql = 'SELECT * FROM missions WHERE 1=1';
    const params: unknown[] = [];
    if (status) { params.push(status); sql += ` AND status = $${params.length}`; }
    if (priority) { params.push(priority); sql += ` AND priority = $${params.length}`; }
    sql += ' ORDER BY created_at DESC';
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const mission = await query('SELECT * FROM missions WHERE id = $1', [req.params.id]);
    if (!mission.rows[0]) { res.status(404).json({ success: false, message: 'Misión no encontrada' }); return; }
    const tasks = await query('SELECT * FROM tasks WHERE mission_id = $1 ORDER BY created_at DESC', [req.params.id]);
    const alerts = await query('SELECT * FROM alerts WHERE mission_id = $1 ORDER BY created_at DESC', [req.params.id]);
    const recommendations = await query(
      'SELECT * FROM recommendations WHERE mission_id = $1 ORDER BY created_at DESC', [req.params.id]
    );
    res.json({ success: true, data: { ...mission.rows[0], tasks: tasks.rows, alerts: alerts.rows, recommendations: recommendations.rows } });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  classification: z.enum(['top_secret', 'secret', 'confidential', 'unclassified']).default('confidential'),
  start_date: z.string().optional(),
  objectives: z.array(z.object({ id: z.string(), description: z.string(), status: z.string() })).default([]),
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, errors: parsed.error.errors }); return; }
  try {
    const { title, description, priority, classification, start_date, objectives } = parsed.data;
    const result = await query(
      `INSERT INTO missions (title, description, status, priority, classification, commander_id, start_date, objectives)
       VALUES ($1, $2, 'planning', $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, priority, classification, req.user!.userId, start_date || null, JSON.stringify(objectives)]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error al crear misión' });
  }
});

router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
  const allowed = ['title', 'description', 'status', 'priority', 'classification', 'objectives', 'end_date'];
  const fields = Object.keys(req.body).filter(k => allowed.includes(k));
  if (!fields.length) { res.status(400).json({ success: false, message: 'Sin campos para actualizar' }); return; }
  try {
    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
    const values = fields.map(f => f === 'objectives' ? JSON.stringify(req.body[f]) : req.body[f]);
    values.push(req.params.id);
    await query(`UPDATE missions SET ${setClause} WHERE id = $${values.length}`, values);
    const result = await query('SELECT * FROM missions WHERE id = $1', [req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error al actualizar' });
  }
});

// Trigger the demo logistics workflow on a mission
router.post('/:id/trigger-workflow', async (req: Request, res: Response): Promise<void> => {
  try {
    const mission = await query('SELECT id FROM missions WHERE id = $1', [req.params.id]);
    if (!mission.rows[0]) { res.status(404).json({ success: false, message: 'Misión no encontrada' }); return; }

    // Run workflow async
    orchestrator.executeLogisticsEmergencyWorkflow('manual-trigger', req.params.id)
      .catch(err => console.error('Workflow error:', err));

    res.json({ success: true, message: 'Flujo de trabajo iniciado', missionId: req.params.id });
  } catch {
    res.status(500).json({ success: false, message: 'Error al iniciar workflow' });
  }
});

export default router;
