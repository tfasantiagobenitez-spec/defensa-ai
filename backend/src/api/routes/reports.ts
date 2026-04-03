import { Router, Request, Response } from 'express';
import { query } from '../../database/db';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT r.*, a.name as agent_name, m.title as mission_title
       FROM reports r
       LEFT JOIN agents a ON r.generated_by_agent_id = a.id
       LEFT JOIN missions m ON r.mission_id = m.id
       ORDER BY r.created_at DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT r.*, a.name as agent_name, m.title as mission_title
       FROM reports r
       LEFT JOIN agents a ON r.generated_by_agent_id = a.id
       LEFT JOIN missions m ON r.mission_id = m.id
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Informe no encontrado' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.patch('/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `UPDATE reports SET approved_by = $1, approved_at = NOW() WHERE id = $2 RETURNING *`,
      [req.user!.userId, req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ success: false, message: 'Informe no encontrado' }); return; }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
