import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { logger, requestLogger } from './middleware/logger';
import { testConnection } from './database/db';
import { initWebSocket } from './websocket/wsServer';
import { orchestrator } from './orchestrator';

// Routes
import authRoutes from './api/routes/auth';
import agentRoutes from './api/routes/agents';
import missionRoutes from './api/routes/missions';
import alertRoutes from './api/routes/alerts';
import taskRoutes from './api/routes/tasks';
import reportRoutes from './api/routes/reports';
import logRoutes from './api/routes/logs';
import recommendationRoutes from './api/routes/recommendations';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// Trust proxy (behind Nginx)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 500,
  validate: { xForwardedForHeader: false },
  message: { success: false, message: 'Demasiadas solicitudes. Intente nuevamente en 15 minutos.' },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(requestLogger);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'OPERACIONAL',
    timestamp: new Date().toISOString(),
    system: 'GenAI Defensa Argentina',
    version: '1.0.0',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/recommendations', recommendationRoutes);

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint no encontrado' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
});

// Start
async function start(): Promise<void> {
  try {
    await testConnection();

    const server = createServer(app);
    initWebSocket(server);

    // Init orchestrator
    orchestrator.init();

    server.listen(PORT, () => {
      logger.info(`[SERVER] GenAI Defensa Argentina API running on port ${PORT}`);
      logger.info(`[SERVER] Environment: ${process.env.NODE_ENV}`);
      logger.info(`[SERVER] WebSocket: ws://localhost:${PORT}/ws`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      logger.info('[SERVER] Shutting down gracefully...');
      server.close(() => {
        logger.info('[SERVER] HTTP server closed');
        process.exit(0);
      });
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    logger.error('[SERVER] Fatal startup error:', err);
    process.exit(1);
  }
}

start();
