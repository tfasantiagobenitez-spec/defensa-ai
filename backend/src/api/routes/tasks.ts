import { Router, Request, Response } from 'express';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, mission_id, agent_id } = req.query;
    let sql = `SELECT t.*, a.name as agent_name, m.title as mission_title
               FROM tasks t
               LEFT JOIN agents a ON t.assigned_agent_id = a.id
               LEFT JOIN missions m ON t.mission_id = m.id
               WHERE 1=1`;
    const params: unknown[] = [];
    if (status) { params.push(status); sql += ` AND t.status = $${params.length}`; }
    if (mission_id) { params.push(mission_id); sql += ` AND t.mission_id = $${params.length}`; }
    if (agent_id) { params.push(agent_id); sql += ` AND t.assigned_agent_id = $${params.length}`; }
    sql += ' ORDER BY t.created_at DESC LIMIT 100';
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT t.*, a.name as agent_name, a.type as agent_type, m.title as mission_title
       FROM tasks t
       LEFT JOIN agents a ON t.assigned_agent_id = a.id
       LEFT JOIN missions m ON t.mission_id = m.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Tarea no encontrada' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id/reasoning', async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await query(
      'SELECT output_data, title FROM tasks WHERE id = $1', [req.params.id]
    );
    if (!task.rows[0]) { res.status(404).json({ success: false, message: 'Tarea no encontrada' }); return; }
    const logs = await query(
      'SELECT reasoning, action, created_at FROM logs WHERE task_id = $1 ORDER BY created_at',
      [req.params.id]
    );
    res.json({
      success: true,
      data: {
        task_title: task.rows[0].title,
        output: task.rows[0].output_data,
        reasoning_chain: logs.rows,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
