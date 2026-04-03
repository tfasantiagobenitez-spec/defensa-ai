import { Router, Request, Response } from 'express';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';
import { broadcast } from '../../websocket/wsServer';

const router = Router();
router.use(authenticate);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, priority, mission_id } = req.query;
    let sql = `SELECT r.*, a.name as agent_name, m.title as mission_title
               FROM recommendations r
               LEFT JOIN agents a ON r.generated_by_agent_id = a.id
               LEFT JOIN missions m ON r.mission_id = m.id
               WHERE 1=1`;
    const params: unknown[] = [];
    if (status) { params.push(status); sql += ` AND r.status = $${params.length}`; }
    if (priority) { params.push(priority); sql += ` AND r.priority = $${params.length}`; }
    if (mission_id) { params.push(mission_id); sql += ` AND r.mission_id = $${params.length}`; }
    sql += ' ORDER BY r.created_at DESC';
    const result = await query(sql, params);
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT r.*, a.name as agent_name FROM recommendations r
       LEFT JOIN agents a ON r.generated_by_agent_id = a.id
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'No encontrado' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.post('/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE recommendations SET status = 'approved', approved_by = $1, approved_at = NOW()
       WHERE id = $2 RETURNING *`,
      [req.user!.userId, req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'No encontrada' }); return; }
    broadcast({ type: 'recommendation:new', payload: result.rows[0], timestamp: new Date().toISOString() });
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.post('/:id/reject', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE recommendations SET status = 'rejected' WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'No encontrada' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.post('/:id/implement', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE recommendations SET status = 'implemented' WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'No encontrada' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
