import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

let sharedSocket: Socket | null = null;

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!sharedSocket) {
      sharedSocket = io(import.meta.env.VITE_API_URL ?? 'http://localhost:4000', { transports: ['websocket'] });
    }
    socketRef.current = sharedSocket;
  }, []);

  return socketRef;
}

export function useDoctorSlotUpdates(doctorId: string | undefined, onUpdate: () => void) {
  const socketRef = useSocket();

  useEffect(() => {
    if (!doctorId) return;
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit('join:doctor', doctorId);
    socket.on('slot:booked', onUpdate);
    socket.on('slot:cancelled', onUpdate);

    return () => {
      socket.emit('leave:doctor', doctorId);
      socket.off('slot:booked', onUpdate);
      socket.off('slot:cancelled', onUpdate);
    };
  }, [doctorId, onUpdate, socketRef]);
}
