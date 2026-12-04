import type { AppServer } from "./events.js";
import { ROOMS } from "./participants.js";
import { createPoll, findOpenPoll, resultsOf, validatePoll } from "./polls.js";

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

    socket.on("poll:open", (input, ack) => {
      const error = validatePoll(input);
      if (error) {
        return ack({ ok: false, error });
      }
      const poll = createPoll(input);
      const state = { poll, results: resultsOf(poll) };
      io.to(poll.room).emit("poll:opened", state);
      ack({ ok: true, ...state });
    });

    socket.on("poll:close", (room, ack) => {
      const poll = findOpenPoll(room);
      if (!poll) {
        return ack({ ok: false, error: "aucun sondage ouvert dans cette salle" });
      }
      poll.open = false;
      const state = { poll, results: resultsOf(poll) };
      io.to(room).emit("poll:closed", state);
      ack({ ok: true, ...state });
    });
  });
}
