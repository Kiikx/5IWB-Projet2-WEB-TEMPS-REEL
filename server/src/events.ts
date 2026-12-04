import type { Server } from "socket.io";

export type Reply = { ok: true } | { ok: false; error: string };

export type ClientToServer = {
  "room:join": (room: string, ack: (reply: Reply) => void) => void;
};

export type ServerToClient = {
  welcome: (data: { pseudo: string; rooms: string[] }) => void;
  "room:members": (data: { room: string; members: string[] }) => void;
  rooms: (rooms: string[]) => void;
};

export type SocketData = {
  pseudo: string;
};

export type AppServer = Server<ClientToServer, ServerToClient, Record<string, never>, SocketData>;
