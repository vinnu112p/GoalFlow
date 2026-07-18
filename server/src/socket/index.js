const { Server } = require('socket.io');

let io = null;
const onlineUsers = new Map();

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] A user connected: ${socket.id}`);

    // Client registers their userId
    socket.on('register', (userId) => {
      if (userId) {
        onlineUsers.set(userId.toString(), socket.id);
        console.log(`[Socket] User ${userId} registered to socket ${socket.id}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
      for (const [uid, sid] of onlineUsers.entries()) {
        if (sid === socket.id) {
          onlineUsers.delete(uid);
          console.log(`[Socket] User ${uid} removed from active connections`);
          break;
        }
      }
    });
  });

  return io;
}

function emitToUser(userId, event, payload) {
  if (!io) {
    console.error('[Socket] Cannot emit. Socket.io is not initialized.');
    return;
  }
  const socketId = onlineUsers.get(userId.toString());
  if (socketId) {
    io.to(socketId).emit(event, payload);
    console.log(`[Socket] Emitted event '${event}' to user ${userId}`);
  } else {
    console.log(`[Socket] User ${userId} is offline. Skipping real-time emit.`);
  }
}

function getIO() {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
}

module.exports = {
  initSocket,
  emitToUser,
  getIO,
};
