import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import type { ClientToServer, ServerToClient, SocketData } from "./events.js";
import { registerParticipants } from "./participants.js";
import { registerAnimateur } from "./animateur.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = Number(process.env.PORT) || 3001;
export const server = app.listen(PORT, () => console.log(`http://localhost:${PORT}`));

export const io = new Server<ClientToServer, ServerToClient, Record<string, never>, SocketData>(server, {
  cors: { origin: "*" },
});

registerParticipants(io);
registerAnimateur(io);
