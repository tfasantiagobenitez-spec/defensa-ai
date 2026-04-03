import winston from 'winston';
import { Request, Response, NextFunction } from 'express';
import { query } from '../database/db';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level.toUpperCase()}] ${stack || message}`;
});

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
    }),
  ],
});

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger.log(level, `${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
}

export async function logAgentAction(
  agentId: string,
  action: string,
  reasoning: string,
  details?: Record<string, unknown>,
  missionId?: string,
  taskId?: string
): Promise<void> {
  try {
    await query(
      `INSERT INTO logs (agent_id, mission_id, task_id, action, entity_type, details, reasoning)
       VALUES ($1, $2, $3, $4, 'agent_action', $5, $6)`,
      [agentId, missionId || null, taskId || null, action, JSON.stringify(details || {}), reasoning]
    );
  } catch (err) {
    logger.error('Failed to log agent action:', err);
  }
}

export async function logAudit(
  userId: string | undefined,
  action: string,
  entityType: string,
  entityId: string | undefined,
  details?: Record<string, unknown>,
  ipAddress?: string
): Promise<void> {
  try {
    await query(
      `INSERT INTO logs (user_id, action, entity_type, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId || null, action, entityType, entityId || null, JSON.stringify(details || {}), ipAddress || null]
    );
  } catch (err) {
    logger.error('Failed to log audit:', err);
  }
}
