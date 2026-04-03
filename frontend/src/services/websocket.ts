import { WSMessage, WSMessageType } from '../types';

type Listener = (payload: unknown) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<Listener>>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectDelay = 2000;
  private token: string | null = null;
  public isConnected = false;

  connect(token: string): void {
    this.token = token;
    this.doConnect();
  }

  private doConnect(): void {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const host = window.location.host;
    const url = `${protocol}://${host}/ws?token=${this.token}`;
    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectDelay = 2000;
        this.emit('connected', null);
        console.log('[WS] Connected to Defense AI');
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data);
          this.emit(msg.type, msg.payload);
          this.emit('*', msg);
        } catch { /* ignore */ }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.emit('disconnected', null);
        console.warn('[WS] Disconnected. Reconnecting in', this.reconnectDelay, 'ms');
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, 30000);
      this.doConnect();
    }, this.reconnectDelay);
  }

  disconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
    this.isConnected = false;
  }

  on(event: WSMessageType | 'connected' | 'disconnected' | '*', cb: Listener): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(cb);
    return () => this.listeners.get(event)?.delete(cb);
  }

  private emit(event: string, payload: unknown): void {
    this.listeners.get(event)?.forEach(cb => cb(payload));
  }
}

export const wsService = new WebSocketService();
