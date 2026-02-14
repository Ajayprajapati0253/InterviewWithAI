import { Server } from "socket.io";
import { registerInterviewHandlers } from "./interviewHandler.js";

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || "*",
    },
  });

  registerInterviewHandlers(io);

  return io;
}
