import { io } from "socket.io-client";

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 8,
      reconnectionDelay: 700,
    });
  }
  return socket;
};

export const connectSocket = () => {
  const current = getSocket();
  if (!current.connected) current.connect();
  return current;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.disconnect();
};
