import type { Server } from 'socket.io';

let ioInstance: Server | null = null;

export const setIo = (io: Server) => {
  ioInstance = io;
};

export const getIo = (): Server | null => ioInstance;

export const emitToAll = (event: string, payload?: unknown) => {
  ioInstance?.emit(event, payload);
};
