import type { PollInput, Results, VoteInput } from "./events.js";
import type { Participant, Poll, Vote } from "./types.js";
import { ROOMS } from "./participants.js";

const polls: Poll[] = [];
export const votes: Vote[] = [];
let nextId = 1;

export function findOpenPoll(room: string): Poll | undefined {
  return polls.find((p) => p.room === room && p.open);
}

export function resultsOf(poll: Poll): Results {
  const results: Results = {};
  for (const choice of poll.choices) {
    results[choice] = votes.filter((v) => v.pollId === poll.id && v.choice === choice).length;
  }
  return results;
}

export function validatePoll(input: PollInput): string | null {
  if (!input || typeof input.room !== "string" || !ROOMS.includes(input.room)) {
    return "salle inconnue";
  }
  if (typeof input.question !== "string" || input.question.trim() === "") {
    return "la question est vide";
  }
  if (!Array.isArray(input.choices) || input.choices.length < 2 || input.choices.length > 4) {
    return "il faut entre 2 et 4 choix";
  }
  const choices = input.choices.map((c) => (typeof c === "string" ? c.trim() : ""));
  if (choices.some((c) => c === "")) {
    return "un choix est vide";
  }
  if (new Set(choices).size !== choices.length) {
    return "deux choix sont identiques";
  }
  if (findOpenPoll(input.room)) {
    return "un sondage est déjà ouvert dans cette salle";
  }
  return null;
}

export function findPoll(id: Poll["id"]): Poll | undefined {
  return polls.find((p) => p.id === id);
}

export function checkVote(participant: Participant, input: VoteInput): string | null {
  const poll = input ? findPoll(input.pollId) : undefined;
  if (!poll) {
    return "sondage inconnu";
  }
  if (!poll.open) {
    return "sondage clos";
  }
  if (!poll.choices.includes(input.choice)) {
    return "choix inconnu";
  }
  if (participant.room !== poll.room) {
    return "participant hors de la salle";
  }
  if (votes.some((v) => v.pollId === poll.id && v.pseudo === participant.pseudo)) {
    return "vote déjà fait";
  }
  return null;
}

export function createPoll(input: PollInput): Poll {
  const poll: Poll = {
    id: nextId++,
    room: input.room,
    question: input.question.trim(),
    choices: input.choices.map((c) => c.trim()),
    open: true,
  };
  polls.push(poll);
  return poll;
}
