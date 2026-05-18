import { Server as HTTPServer } from 'http';
import { Server as SocketServer } from 'socket.io';

let io: SocketServer;

export function initSocket(server: HTTPServer): SocketServer {
  io = new SocketServer(server, {
    cors: {
      origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    socket.on('join:doctor', (doctorId: string) => {
      socket.join(`doctor:${doctorId}`);
    });

    socket.on('leave:doctor', (doctorId: string) => {
      socket.leave(`doctor:${doctorId}`);
    });
  });

  return io;
}

export function getIO(): SocketServer {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}
