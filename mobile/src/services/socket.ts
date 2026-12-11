import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../config/api';
import { tokenStorage } from './api';
let socket: Socket | null = null;
export async function connectSocket(): Promise<Socket> {
  const token = await tokenStorage.get();
  if (!socket) socket = io(SOCKET_URL, { transports: ['websocket'], autoConnect: false, auth: { token }, reconnection: true, reconnectionAttempts: 8, reconnectionDelay: 1000 });
  socket.auth = { token };
  if (!socket.connected) socket.connect();
  return socket;
}
export function getSocket() { return socket; }
export function disconnectSocket() { socket?.disconnect(); socket = null; }
