import type { AppServer } from "./events.js";
import type { Participant } from "./types.js";

export const ROOMS = ["Amphi", "Salle 1", "Salle 2"];
export const participants = new Map<string, Participant>();

function isTaken(pseudo: string): boolean {
  return [...participants.values()].some((p) => p.pseudo === pseudo);
}

export function registerParticipants(io: AppServer) {
  io.use((socket, next) => {
    const pseudo = socket.handshake.auth.pseudo;
    if (typeof pseudo !== "string" || pseudo.trim() === "") {
      return next(new Error("pseudo absent ou vide"));
    }
    if (isTaken(pseudo.trim())) {
      return next(new Error("pseudo déjà pris"));
    }
    socket.data.pseudo = pseudo.trim();
    next();
  });

  io.on("connection", (socket) => {
    const participant: Participant = { pseudo: socket.data.pseudo, room: null };
    participants.set(socket.id, participant);
    socket.emit("welcome", { pseudo: participant.pseudo, rooms: ROOMS });

    socket.on("disconnect", () => {
      participants.delete(socket.id);
    });
  });
}
