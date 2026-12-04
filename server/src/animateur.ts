import type { AppServer } from "./events.js";
import { ROOMS } from "./participants.js";

export function registerAnimateur(io: AppServer) {
  const admin = io.of("/animateur");

  admin.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!process.env.ANIMATEUR_TOKEN || token !== process.env.ANIMATEUR_TOKEN) {
      return next(new Error("token animateur absent ou invalide"));
    }
    next();
  });

  admin.on("connection", (socket) => {
    socket.emit("rooms", ROOMS);
  });
}
