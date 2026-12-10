import type { Server as HttpServer } from 'http';
import { Server, type Socket } from 'socket.io';
import { env } from '../config/env';
import { User } from '../models/User';
import {
  createCallLogMessage,
  createMessage,
} from '../services/message.service';
import { verifyAccessToken } from '../utils/jwt';

interface ActiveCallRecord {
  callerId: string;
  receiverId: string;
  callType: 'audio' | 'video';
  startedAt: number | null;
}

const activeCalls = new Map<string, ActiveCallRecord>();

function getPairKey(userA: string, userB: string): string {
  return [userA, userB].sort().join(':');
}

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

export function initSocket(server: HttpServer): Server {
  const io = new Server(server, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token || typeof token !== 'string') {
        next(new Error('Authentication required'));
        return;
      }
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.userId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: AuthenticatedSocket) => {
    const userId = socket.userId;
    if (!userId) {
      socket.disconnect();
      return;
    }

    socket.join(userId);

    await User.findByIdAndUpdate(userId, {
      isOnline: true,
      lastSeen: new Date(),
    });
    io.emit('user:status', { userId, isOnline: true });

    socket.on(
      'message:send',
      async (payload: { receiverId: string; content: string }) => {
        try {
          if (!payload?.receiverId || !payload?.content) return;
          const message = await createMessage(
            userId,
            payload.receiverId,
            payload.content
          );
          io.to(payload.receiverId).emit('message:receive', message);
          io.to(userId).emit('message:receive', message);
        } catch (err) {
          console.error('Socket message:send error:', err);
        }
      }
    );

    socket.on('typing:start', (payload: { receiverId: string }) => {
      if (payload?.receiverId) {
        io.to(payload.receiverId).emit('typing:start', { userId });
      }
    });

    socket.on('typing:stop', (payload: { receiverId: string }) => {
      if (payload?.receiverId) {
        io.to(payload.receiverId).emit('typing:stop', { userId });
      }
    });

    socket.on(
      'call:initiate',
      (payload: {
        receiverId: string;
        room: string;
        callType: 'audio' | 'video';
        caller: {
          id: string;
          username: string;
          displayName: string;
          avatar?: string;
        };
      }) => {
        if (!payload?.receiverId || !payload?.room) return;
        activeCalls.set(getPairKey(userId, payload.receiverId), {
          callerId: userId,
          receiverId: payload.receiverId,
          callType: payload.callType,
          startedAt: null,
        });
        io.to(payload.receiverId).emit('call:incoming', {
          callerId: userId,
          room: payload.room,
          callType: payload.callType,
          caller: payload.caller,
        });
      }
    );

    socket.on(
      'call:accept',
      (payload: {
        callerId: string;
        room: string;
        callType: 'audio' | 'video';
      }) => {
        if (!payload?.callerId) return;
        const key = getPairKey(userId, payload.callerId);
        const existing = activeCalls.get(key);
        if (existing) {
          existing.startedAt = Date.now();
        }
        io.to(payload.callerId).emit('call:accepted', {
          room: payload.room,
          callType: payload.callType,
        });
      }
    );

    socket.on('call:reject', async (payload: { callerId: string }) => {
      if (!payload?.callerId) return;
      const key = getPairKey(userId, payload.callerId);
      const record = activeCalls.get(key);
      activeCalls.delete(key);

      if (record) {
        const logMsg = await createCallLogMessage(
          record.callerId,
          record.receiverId,
          { callType: record.callType, status: 'rejected' }
        );
        io.to(record.callerId).emit('message:receive', logMsg);
        io.to(record.receiverId).emit('message:receive', logMsg);
      }

      io.to(payload.callerId).emit('call:rejected', { userId });
    });

    socket.on('call:end', async (payload: { peerId: string }) => {
      if (!payload?.peerId) return;
      const key = getPairKey(userId, payload.peerId);
      const record = activeCalls.get(key);
      activeCalls.delete(key);

      if (record) {
        const durationSeconds = record.startedAt
          ? Math.max(1, Math.round((Date.now() - record.startedAt) / 1000))
          : undefined;

        const logMsg = await createCallLogMessage(
          record.callerId,
          record.receiverId,
          {
            callType: record.callType,
            status: record.startedAt ? 'completed' : 'missed',
            ...(durationSeconds !== undefined ? { durationSeconds } : {}),
          }
        );
        io.to(record.callerId).emit('message:receive', logMsg);
        io.to(record.receiverId).emit('message:receive', logMsg);
      }

      io.to(payload.peerId).emit('call:ended', { userId });
    });

    socket.on('disconnect', async () => {
      const lastSeen = new Date();
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen,
      });
      io.emit('user:status', { userId, isOnline: false, lastSeen });
    });
  });

  io.engine.on('connection_error', (err) => {
  console.log('SOCKET CONNECTION ERROR:', {
    code: err.code,
    message: err.message,
    origin: err.req.headers.origin,
  });
});

  return io;
}
