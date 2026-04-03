import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../../database/db';
import { generateToken, authenticate } from '../../middleware/auth';
import { logAudit } from '../../middleware/logger';
import { User } from '../../types';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Email y contraseña requeridos' });
    return;
  }
  const { email, password } = parsed.data;
  try {
    const result = await query<User & { password_hash: string }>(
      'SELECT * FROM users WHERE email = $1 AND is_active = TRUE',
      [email]
    );
    const user = result.rows[0];
    if (!user) {
      res.status(401).json({ success: false, message: 'Credenciales inválidas' });
      return;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Credenciales inválidas' });
      return;
    }
    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      clearance_level: user.clearance_level,
    });
    await logAudit(user.id, 'USER_LOGIN', 'user', user.id, { email }, req.ip);
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          rank: user.rank,
          unit: user.unit,
          clearance_level: user.clearance_level,
          role: user.role,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

router.get('/me', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query<User>(
      'SELECT id, email, full_name, rank, unit, clearance_level, role, created_at, last_login FROM users WHERE id = $1',
      [req.user!.userId]
    );
    if (!result.rows[0]) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      return;
    }
    res.json({ success: true, data: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Error interno' });
  }
});

export default router;
