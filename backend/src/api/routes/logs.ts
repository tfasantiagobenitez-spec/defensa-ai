import { Router, Request, Response } from 'express';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);
    const offset = (page - 1) * limit;
    const result = await query(
      `SELECT l.*, u.full_name as user_name, u.rank as user_rank,
              a.name as agent_name, a.type as agent_type
       FROM logs l
       LEFT JOIN users u ON l.user_id = u.id
       LEFT JOIN agents a ON l.agent_id = a.id
       ORDER BY l.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const count = await query('SELECT COUNT(*) as total FROM logs');
    res.json({ success: true, data: result.rows, total: parseInt(count.rows[0].total), page, limit });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/agent/:agentId', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      'SELECT * FROM logs WHERE agent_id = $1 ORDER BY created_at DESC LIMIT 100',
      [req.params.agentId]
    );
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/mission/:missionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT l.*, a.name as agent_name, u.full_name as user_name
       FROM logs l
       LEFT JOIN agents a ON l.agent_id = a.id
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.mission_id = $1
       ORDER BY l.created_at ASC`,
      [req.params.missionId]
    );
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
