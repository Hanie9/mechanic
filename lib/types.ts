export type Plan = "free" | "paid";

export type Car = {
  id: string;
  model: string;
  year: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
  carId: string;
};

/** Live human-support thread (user ↔ staff). */
export type HumanMessage = {
  id: string;
  role: "user" | "staff";
  text: string;
  at: number;
  topic?: string;
};

/** @deprecated legacy ticket shape — migrated in normalizeUser */
export type HumanNote = {
  id: string;
  no: number;
  topic: string;
  body: string;
  at: number;
  replyText: string;
  replyReadyAt: number;
  replyAt: number | null;
};

export type Reminder = {
  id: string;
  carId: string;
  title: string;
  date: string;
  note: string;
};

export type PendingAi = {
  answer: string;
  carId: string;
  readyAt: number;
};

export type User = {
  phone: string;
  firstName: string;
  lastName: string;
  plan: Plan;
  planSince: number | null;
  createdAt: number | null;
  cars: Car[];
  aiDate: string;
  aiCount: number;
  messages: ChatMessage[];
  human: HumanMessage[];
  reminders: Reminder[];
  orderSeq: number;
  pendingAi: PendingAi | null;
};

export type DB = {
  users: Record<string, User>;
  session: string | null;
};

export type OtpTicket = {
  phone: string;
  code: string;
  sentAt: number;
};
