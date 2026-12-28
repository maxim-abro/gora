import { Injectable, OnModuleDestroy, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { Client } from 'pg';
import { WebSocket, WebSocketServer } from 'ws';
import { AuthService, type Session } from '../auth/auth.service';
import { sessionCookie, webOrigins } from '../auth/browser';
import { connection, Db } from '../database/db';

const path = '/progress/notifications/ws';

function reject(socket: Duplex, status: string) {
  if (!socket.destroyed)
    socket.end('HTTP/1.1 ' + status + '\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
}

@Injectable()
export class NotificationSocket implements OnModuleInit, OnModuleDestroy {
  private readonly server = new WebSocketServer({
    noServer: true,
    maxPayload: 256,
    perMessageDeflate: false,
    clientTracking: false,
  });
  private readonly clients = new Map<string, Map<WebSocket, Buffer>>();
  private readonly dashboards = new Set<WebSocket>();
  private readonly waiting = new Set<WebSocket>();
  private listener?: Client;
  private online = false;
  private closing = false;
  private retry?: NodeJS.Timeout;
  private invalidate?: NodeJS.Timeout;
  private ping?: NodeJS.Timeout;

  constructor(
    private readonly auth: AuthService,
    private readonly db: Db,
  ) {}

  attach(http: Server) {
    http.on('upgrade', (req, socket, head) => {
      socket.on('error', () => socket.destroy());
      void this.upgrade(req, socket, head).catch((e) =>
        reject(
          socket,
          e instanceof UnauthorizedException ? '401 Unauthorized' : '503 Service Unavailable',
        ),
      );
    });
  }

  private async upgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
    if (req.url !== path) return reject(socket, '404 Not Found');
    if (!webOrigins().includes(req.headers.origin ?? '')) return reject(socket, '403 Forbidden');
    const session = await this.auth.session(sessionCookie(req));
    if (session.user.temporary_until) return reject(socket, '403 Forbidden');
    if (!this.online || this.closing) return reject(socket, '503 Service Unavailable');
    if ((this.clients.get(session.user.id)?.size ?? 0) >= 20)
      return reject(socket, '429 Too Many Requests');
    this.server.handleUpgrade(req, socket, head, (ws) => this.accept(ws, session));
  }

  private accept(ws: WebSocket, { user, key, expiresAt }: Session) {
    const peers = this.clients.get(user.id) ?? new Map<WebSocket, Buffer>();
    if (ws.protocol === 'gora-analytics' && user.role === 'admin') this.dashboards.add(ws);
    peers.set(ws, key);
    this.clients.set(user.id, peers);
    const expiry = setTimeout(() => ws.close(4001), Math.max(0, expiresAt.getTime() - Date.now()));
    ws.on('error', () => ws.terminate());
    ws.on('pong', () => this.waiting.delete(ws));
    ws.on('message', () => ws.close(1008));
    ws.on('close', () => {
      clearTimeout(expiry);
      this.waiting.delete(ws);
      this.dashboards.delete(ws);
      peers.delete(ws);
      if (!peers.size) this.clients.delete(user.id);
    });
    // Never send private content, session tokens or identifiers over this channel.
    // The client refreshes its own authenticated snapshot, including missed changes.
    ws.send('ready');
  }

  async onModuleInit() {
    await this.listen();
    this.ping = setInterval(() => {
      for (const peers of this.clients.values()) {
        for (const ws of peers.keys()) {
          if (this.waiting.has(ws)) ws.terminate();
          else if (ws.readyState === WebSocket.OPEN) {
            this.waiting.add(ws);
            ws.ping();
          }
        }
      }
    }, 25000);
  }

  private async listen() {
    const client = new Client({
      ...connection(),
      application_name: 'gora-notifications',
      keepAlive: true,
    });
    this.listener = client;
    const lost = () => {
      if (this.listener !== client || this.closing) return;
      console.warn('Notification listener disconnected. Retrying.');
      this.online = false;
      this.listener = undefined;
      void client.end().catch(() => {});
      // Force browsers to catch up after a broken LISTEN connection.
      for (const peers of this.clients.values()) for (const ws of peers.keys()) ws.terminate();
      this.retry = setTimeout(() => void this.listen(), 2000);
    };
    client.on('end', lost);
    client.on('error', lost);
    client.on('notification', ({ channel, payload }) => {
      if (channel === 'gora_dashboard') {
        if (this.dashboards.size && !this.invalidate) {
          this.invalidate = setTimeout(() => {
            this.invalidate = undefined;
            for (const ws of this.dashboards) {
              if (ws.readyState === WebSocket.OPEN && !ws.bufferedAmount) ws.send('analytics');
            }
          }, 200);
        }
        return;
      }
      if (!payload) return;
      const peers = this.clients.get(payload);
      if (!peers) return;
      if (channel === 'gora_session_changed') {
        void this.checkSessions(payload, peers);
      } else if (channel === 'gora_ai_changed') {
        for (const ws of peers.keys())
          if (this.dashboards.has(ws) && ws.readyState === WebSocket.OPEN) ws.send('ai');
      } else if (channel === 'gora_inbox_changed') {
        for (const ws of peers.keys()) {
          if (ws.readyState === WebSocket.OPEN) ws.send('changed');
        }
      }
    });
    try {
      await client.connect();
      await client.query(
        'LISTEN gora_inbox_changed; LISTEN gora_session_changed; LISTEN gora_dashboard; LISTEN gora_ai_changed',
      );
      if (this.listener === client) this.online = true;
    } catch {
      lost();
    }
  }

  private async checkSessions(userId: string, peers: Map<WebSocket, Buffer>) {
    const current = [...peers];
    try {
      const { rows } = await this.db.pool.query<{ digest: Buffer }>(
        'SELECT digest FROM sessions WHERE user_id=$1 AND expires_at>now()',
        [userId],
      );
      for (const [socket, key] of current) {
        if (!rows.some((row) => row.digest.equals(key))) socket.close(4001);
      }
    } catch {
      for (const [socket] of current) socket.terminate();
    }
  }

  async onModuleDestroy() {
    this.closing = true;
    clearTimeout(this.retry);
    clearTimeout(this.invalidate);
    clearInterval(this.ping);
    for (const peers of this.clients.values()) for (const ws of peers.keys()) ws.terminate();
    this.server.close();
    await this.listener?.end();
  }
}
