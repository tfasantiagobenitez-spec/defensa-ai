import { WebSocket, WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { WebSocketMessage, JWTPayload } from '../types';
import { logger } from '../middleware/logger';
import { parse } from 'url';

interface AuthenticatedClient {
  ws: WebSocket;
  userId: string;
  role: string;
  subscriptions: Set<string>;
}

const clients = new Map<string, AuthenticatedClient>();
let wss: WebSocketServer;

export function initWebSocket(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const { query: qs } = parse(req.url || '', true);
    const token = qs.token as string;

    let userPayload: JWTPayload | null = null;
    if (token) {
      try {
        userPayload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-change-in-production') as JWTPayload;
      } catch {
        logger.warn('[WS] Invalid token on connection');
      }
    }

    const clientId = userPayload?.userId || `anon-${Date.now()}`;
    const client: AuthenticatedClient = {
      ws,
      userId: clientId,
      role: userPayload?.role || 'guest',
      subscriptions: new Set(['global']),
    };
    clients.set(clientId, client);
    logger.info(`[WS] Client connected: ${clientId} (${clients.size} total)`);

    // Send welcome message
    sendToClient(ws, {
      type: 'log:new',
      payload: { message: 'Conexión establecida con Sistema de Defensa AI', timestamp: new Date() },
      timestamp: new Date().toISOString(),
    });

    ws.on('message', (data: Buffer) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'subscribe' && msg.channel) {
          client.subscriptions.add(msg.channel);
        }
        if (msg.type === 'ping') {
          sendToClient(ws, { type: 'log:new', payload: { pong: true }, timestamp: new Date().toISOString() });
        }
      } catch {
        // ignore malformed messages
      }
    });

    ws.on('close', () => {
      clients.delete(clientId);
      logger.info(`[WS] Client disconnected: ${clientId} (${clients.size} remaining)`);
    });

    ws.on('error', (err) => {
      logger.error(`[WS] Client error ${clientId}:`, err);
      clients.delete(clientId);
    });
  });

  // Heartbeat
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    });
  }, 30000);

  wss.on('close', () => clearInterval(heartbeatInterval));

  logger.info('[WS] WebSocket server initialized');
  return wss;
}

function sendToClient(ws: WebSocket, message: WebSocketMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(message));
    } catch (err) {
      logger.error('[WS] Send error:', err);
    }
  }
}

export function broadcast(message: WebSocketMessage, channel = 'global'): void {
  let count = 0;
  clients.forEach((client) => {
    if (client.subscriptions.has(channel) || channel === 'global') {
      sendToClient(client.ws, message);
      count++;
    }
  });
  if (count > 0) {
    logger.debug(`[WS] Broadcast [${message.type}] to ${count} clients`);
  }
}

export function sendToUser(userId: string, message: WebSocketMessage): void {
  const client = clients.get(userId);
  if (client) {
    sendToClient(client.ws, message);
  }
}

export function getConnectedCount(): number {
  return clients.size;
}

export { wss };
