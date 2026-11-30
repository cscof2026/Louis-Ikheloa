type SocketHandler = (payload?: any) => void;

class SignalingSocket {
  private ws: WebSocket | null = null;
  private handlers = new Map<string, Set<SocketHandler>>();
  private pending: Array<{ event: string; data: unknown }> = [];
  private reconnectTimer: number | undefined;
  private manuallyClosed = false;
  id = '';
  connected = false;

  constructor(private readonly url: string) {
    this.connect();
  }

  private connect() {
    if (this.manuallyClosed) return;
    const ws = new WebSocket(this.url);
    this.ws = ws;

    ws.addEventListener('open', () => {
      this.connected = true;
      for (const message of this.pending.splice(0)) this.write(message.event, message.data);
    });
    ws.addEventListener('message', (event) => {
      try {
        const message = JSON.parse(String(event.data)) as { event?: string; data?: unknown };
        if (message.event === 'connect' && typeof (message.data as any)?.id === 'string') {
          this.id = (message.data as any).id;
        }
        if (message.event) this.dispatch(message.event, message.data);
      } catch (error) {
        console.warn('Invalid signaling message:', error);
      }
    });
    ws.addEventListener('error', () => {
      this.dispatch('connect_error', new Error('Signaling connection failed'));
    });
    ws.addEventListener('close', () => {
      const wasConnected = this.connected;
      this.connected = false;
      this.id = '';
      if (wasConnected) this.dispatch('disconnect', 'transport close');
      if (!this.manuallyClosed) this.reconnectTimer = window.setTimeout(() => this.connect(), 1000);
    });
  }

  private write(event: string, data: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, data }));
    }
  }

  private dispatch(event: string, payload?: any) {
    for (const handler of [...(this.handlers.get(event) ?? [])]) handler(payload);
  }

  emit(event: string, data?: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) this.write(event, data);
    else this.pending.push({ event, data });
    return this;
  }

  on(event: string, handler: SocketHandler) {
    const handlers = this.handlers.get(event) ?? new Set<SocketHandler>();
    handlers.add(handler);
    this.handlers.set(event, handlers);
    return this;
  }

  once(event: string, handler: SocketHandler) {
    const wrapped: SocketHandler = (payload) => {
      this.off(event, wrapped);
      handler(payload);
    };
    return this.on(event, wrapped);
  }

  off(event: string, handler?: SocketHandler) {
    if (!handler) this.handlers.delete(event);
    else {
      const handlers = this.handlers.get(event);
      handlers?.delete(handler);
      if (handlers?.size === 0) this.handlers.delete(event);
    }
    return this;
  }

  close() {
    this.manuallyClosed = true;
    if (this.reconnectTimer !== undefined) window.clearTimeout(this.reconnectTimer);
    this.ws?.close();
  }
}

const configuredSignalingUrl = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:4001';
const SIGNALING_URL = configuredSignalingUrl.replace(/^http:/, 'ws:').replace(/^https:/, 'wss:');

let socketInstance: SignalingSocket | null = null;
let registeredUserId: string | null = null;

export const getSocket = (): SignalingSocket => {
  if (!socketInstance) {
    socketInstance = new SignalingSocket(SIGNALING_URL);
    socketInstance.on('connect', () => {
      if (registeredUserId) socketInstance?.emit('join-user-room', { userId: registeredUserId });
    });
    socketInstance.on('connect_error', (error) => console.warn('Signaling connection error:', error));
    socketInstance.on('disconnect', (reason) => console.log('Signaling disconnected:', reason));
  }
  return socketInstance;
};

export const registerUserSocket = (userId: string) => {
  if (!userId) return;
  registeredUserId = userId;
  getSocket().emit('join-user-room', { userId });
};
