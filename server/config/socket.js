import { Server } from "socket.io";

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true }
  });

  io.on("connection", socket => {
    socket.on("join:user", userId => {
      if (userId) socket.join(`user:${userId}`);
    });
  });

  return io;
}

export function emitToUser(userId, event, payload) {
  if (io) io.to(`user:${userId}`).emit(event, payload);
}
