import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';
import { runAgent } from '../../services/agentRunner';
import { v4 as uuidv4 } from 'uuid';
import { AgentType, Priority } from '../../types';

const router = Router();
router.use(authenticate);

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM agents ORDER BY name');
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error al obtener agentes' });
  }
});

router.get('/stats/overview', async (_req: Request, res: Response): Promise<void> => {
  try {
    const stats = await query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'idle' THEN 1 ELSE 0 END) as idle,
        SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errors,
        SUM(tasks_completed) as total_tasks,
        AVG(success_rate) as avg_success_rate
      FROM agents
    `);
    res.json({ success: true, data: stats.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error al obtener estadísticas' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM agents WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) {
      res.status(404).json({ success: false, message: 'Agente no encontrado' });
      return;
    }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id/tasks', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT t.*, m.title as mission_title
       FROM tasks t
       LEFT JOIN missions m ON t.mission_id = m.id
       WHERE t.assigned_agent_id = $1
       ORDER BY t.created_at DESC
       LIMIT 50`,
      [req.params.id]
    );
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

const taskSchema = z.object({
  title: z.string().min(1),
  data: z.record(z.unknown()).default({}),
  context: z.record(z.unknown()).default({}),
  priority: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  mission_id: z.string().uuid().optional(),
});

router.post('/:id/task', async (req: Request, res: Response): Promise<void> => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Datos inválidos', errors: parsed.error.errors });
    return;
  }
  try {
    const agentRes = await query<{ type: string }>('SELECT type FROM agents WHERE id = $1', [req.params.id]);
    if (!agentRes.rows[0]) {
      res.status(404).json({ success: false, message: 'Agente no encontrado' });
      return;
    }
    const taskId = uuidv4();
    const { title, data, context, priority, mission_id } = parsed.data;
    await query(
      `INSERT INTO tasks (id, assigned_agent_id, mission_id, title, status, priority, type, input_data)
       VALUES ($1, $2, $3, $4, 'pending', $5, $6, $7)`,
      [taskId, req.params.id, mission_id || null, title, priority, agentRes.rows[0].type, JSON.stringify(data)]
    );
    // Run async - don't await
    runAgent(agentRes.rows[0].type as AgentType, {
      task_id: taskId,
      mission_id,
      context,
      data,
      priority: priority as Priority,
    }).catch(console.error);

    res.json({ success: true, data: { task_id: taskId, message: 'Tarea enviada al agente' } });
  } catch {
    res.status(500).json({ success: false, message: 'Error al enviar tarea' });
  }
});

router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;
  const valid = ['idle', 'active', 'processing', 'error', 'offline'];
  if (!valid.includes(status)) {
    res.status(400).json({ success: false, message: 'Estado inválido' });
    return;
  }
  try {
    await query('UPDATE agents SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ success: true, message: 'Estado actualizado' });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
