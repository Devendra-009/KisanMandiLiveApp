import { Server } from "socket.io";
import User from "../modules/user/user.model.js";
import jwt from "jsonwebtoken";
import "../config/env.js";

const userSockets = new Map();
let ioInstance = null;

function configuredOrigins() {
  return (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function onlineUserIds() {
  return [...userSockets.entries()]
    .filter(([, sockets]) => sockets.size > 0)
    .map(([userId]) => userId);
}

function parseChatId(chatId) {
  const parts = String(chatId || "").split("_");
  if (parts.length !== 2) return null;
  return parts;
}

function cookieValue(header, name) {
  const encoded = String(header || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
  try { return encoded ? decodeURIComponent(encoded) : ""; } catch { return ""; }
}

export const getIO = () => {
  if (!ioInstance) throw new Error("Socket.IO has not been initialized");
  return ioInstance;
};

export const getUserSocket = (userId) => {
  const sockets = userSockets.get(String(userId));
  return sockets?.values().next().value || null;
};

export function disconnectUserSockets(userId) {
  ioInstance?.in("user:" + userId).disconnectSockets(true);
}

export default function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: configuredOrigins(),
      credentials: true,
    },
    allowRequest: (request, callback) => {
      const origin = request.headers.origin;
      callback(null, !origin || configuredOrigins().includes(origin));
    },
    transports: ["websocket", "polling"],
    maxHttpBufferSize: 16 * 1024,
  });

  ioInstance = io;

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || cookieValue(socket.handshake.headers.cookie, "token");
      if (!token) return next(new Error("Unauthorized"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
      const userId = decoded?.id?.toString();
      if (!userId || !/^[a-f0-9]{24}$/i.test(userId) || !Number.isFinite(decoded.exp)) return next(new Error("Unauthorized"));

      const user = await User.findById(userId).select("isBlocked sessionVersion isActive").lean();
      if (!user || user.isBlocked || user.isActive === false || (decoded.v ?? 0) !== (user.sessionVersion ?? 0)) return next(new Error("Unauthorized"));
      socket.userId = userId;
      socket.sessionExpiresAt = decoded.exp * 1000;
      return next();
    } catch {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    const expiry = setTimeout(() => socket.disconnect(true), Math.max(0, socket.sessionExpiresAt - Date.now()));
    let eventWindow = Date.now(), eventCount = 0;
    socket.use((_packet, next) => {
      const now = Date.now();
      if (now - eventWindow >= 10000) { eventWindow = now; eventCount = 0; }
      if (++eventCount > 80) return next(new Error("Too many socket events"));
      next();
    });
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socket.id);

    socket.join(`user:${userId}`);
    io.emit("onlineUsers", onlineUserIds());

    socket.on("joinChat", (chatId) => {
      const parts = parseChatId(chatId);
      if (!parts || !parts.includes(userId)) return;
      socket.join(`chat:${parts.sort().join("_")}`);
    });

    socket.on("typing", (payload) => {
      const parts = parseChatId(payload?.chatId);
      if (!parts || !parts.includes(userId)) return;
      socket.to(`chat:${parts.sort().join("_")}`).emit("typing", { sender: userId });
    });

    socket.on("stopTyping", (chatId) => {
      const parts = parseChatId(chatId);
      if (!parts || !parts.includes(userId)) return;
      socket.to(`chat:${parts.sort().join("_")}`).emit("stopTyping", { sender: userId });
    });

    socket.on("disconnect", () => {
      clearTimeout(expiry);
      const sockets = userSockets.get(userId);
      sockets?.delete(socket.id);
      if (sockets?.size === 0) userSockets.delete(userId);
      io.emit("onlineUsers", onlineUserIds());
    });
  });

  return io;
}
