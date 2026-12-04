import type { Server } from "socket.io";
import type { Poll, Vote } from "./types.js";

export type Reply = { ok: true } | { ok: false; error: string };

export type Results = Record<string, number>;

export type PollInput = {
  room: string;
  question: string;
  choices: string[];
};

export type VoteInput = Omit<Vote, "pseudo">;

export type PollState = {
  poll: Poll;
  results: Results;
};

export type PollReply = ({ ok: true } & PollState) | { ok: false; error: string };

export type ClientToServer = {
  "room:join": (room: string, ack: (reply: Reply) => void) => void;
  "poll:open": (input: PollInput, ack: (reply: PollReply) => void) => void;
  "poll:close": (room: string, ack: (reply: PollReply) => void) => void;
  vote: (input: VoteInput, ack: (reply: Reply) => void) => void;
};

export type ServerToClient = {
  welcome: (data: { pseudo: string; rooms: string[] }) => void;
  "room:members": (data: { room: string; members: string[] }) => void;
  rooms: (rooms: string[]) => void;
  "poll:opened": (state: PollState) => void;
  "poll:closed": (state: PollState) => void;
  "poll:results": (state: PollState) => void;
};

export type SocketData = {
  pseudo: string;
};

export type AppServer = Server<ClientToServer, ServerToClient, Record<string, never>, SocketData>;
