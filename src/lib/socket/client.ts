import { io, type Socket } from 'socket.io-client';
import { getToken } from '@/lib/auth/token';

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ??
  'https://frontend-task-chatapp.onrender.com';

let socket: Socket | null = null;
let currentSocketToken: string | null = null;

export function getSocket(): Socket | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const token = getToken();
  if (!token) {
    if (socket) {
      socket.disconnect();
      socket = null;
      currentSocketToken = null;
    }
    return null;
  }

  // If token changed, recreate or re-authenticate connection
  if (socket && currentSocketToken !== token) {
    socket.disconnect();
    socket = null;
  }

  if (!socket) {
    currentSocketToken = token;
    socket = io(SOCKET_URL, {
      auth: { token },
      autoConnect: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });
  } else if (!socket.connected) {
    socket.auth = { token };
    socket.connect();
  }

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentSocketToken = null;
  }
}
