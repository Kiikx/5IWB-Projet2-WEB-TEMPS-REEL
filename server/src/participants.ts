import type { AppServer } from "./events.js";
import type { Participant } from "./types.js";
import { checkVote, findOpenPoll, findPoll, resultsOf, votes } from "./polls.js";

export const ROOMS = ["Amphi", "Salle 1", "Salle 2"];
export const participants = new Map<string, Participant>();

function isTaken(pseudo: string): boolean {
  return [...participants.values()].some((p) => p.pseudo === pseudo);
}

export function membersOf(room: string): string[] {
  return [...participants.values()].filter((p) => p.room === room).map((p) => p.pseudo);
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

  const sendMembers = (room: string) => {
    io.to(room).emit("room:members", { room, members: membersOf(room) });
  };

  io.on("connection", (socket) => {
    const participant: Participant = { pseudo: socket.data.pseudo, room: null };
    participants.set(socket.id, participant);
    socket.emit("welcome", { pseudo: participant.pseudo, rooms: ROOMS });

    socket.on("room:join", (room, ack) => {
      if (typeof room !== "string" || !ROOMS.includes(room)) {
        return ack({ ok: false, error: "salle inconnue" });
      }
      const previous = participant.room;
      if (previous === room) {
        return ack({ ok: true });
      }
      if (previous) {
        socket.leave(previous);
      }
      participant.room = room;
      socket.join(room);
      ack({ ok: true });
      if (previous) {
        sendMembers(previous);
      }
      sendMembers(room);
      const poll = findOpenPoll(room);
      if (poll) {
        socket.emit("poll:opened", { poll, results: resultsOf(poll) });
      }
    });

    socket.on("vote", (input, ack) => {
      const error = checkVote(participant, input);
      if (error) {
        return ack({ ok: false, error });
      }
      votes.push({ pollId: input.pollId, pseudo: participant.pseudo, choice: input.choice });
      ack({ ok: true });
      const poll = findPoll(input.pollId);
      if (poll) {
        const state = { poll, results: resultsOf(poll) };
        io.to(poll.room).emit("poll:results", state);
        io.of("/animateur").emit("poll:results", state);
      }
    });

    socket.on("disconnect", () => {
      participants.delete(socket.id);
      if (participant.room) {
        sendMembers(participant.room);
      }
    });
  });
}
