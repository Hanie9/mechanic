"use client";

import { createContext, useContext, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { isAdminPhone } from "@/lib/admin";
import { craftAnswer } from "@/lib/replies";
import { FREE_LIMIT, MAX_CARS, PAID_LIMIT, THINK_MS } from "@/lib/site";
import type { Car, DB, HumanMessage, OtpTicket, Reminder, User } from "@/lib/types";
import { addDaysIso, daysUntil, tehranToday } from "@/lib/format";

const DB_KEY = "garageh.v1";
const OTP_KEY = "garageh.otp";
const NOTIFY_PREFIX = "garageh.notified";

const emptyDb = (): DB => ({ users: {}, session: null });

type Snapshot = {
  db: DB;
  otp: OtpTicket | null;
  ready: boolean;
  now: number;
};

const serverSnapshot: Snapshot = { db: emptyDb(), otp: null, ready: false, now: 0 };
let snapshot: Snapshot = serverSnapshot;
let hydrated = false;
let askLocked = false;
let pendingTimer: number | null = null;
let tickTimer: number | null = null;
const listeners = new Set<() => void>();

function normalizeHuman(raw: unknown): HumanMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: HumanMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    if (row.role === "user" || row.role === "staff") {
      const text = String(row.text ?? "").trim();
      if (!text) continue;
      out.push({
        id: String(row.id ?? crypto.randomUUID()),
        role: row.role,
        text,
        at: typeof row.at === "number" ? row.at : Date.now(),
        topic: typeof row.topic === "string" ? row.topic : undefined,
      });
      continue;
    }
    const body = typeof row.body === "string" ? row.body.trim() : "";
    if (!body) continue;
    const baseId = String(row.id ?? crypto.randomUUID());
    out.push({
      id: `${baseId}-u`,
      role: "user",
      text: body,
      at: typeof row.at === "number" ? row.at : Date.now(),
      topic: typeof row.topic === "string" ? row.topic : undefined,
    });
    if (row.replyAt && typeof row.replyText === "string" && row.replyText.trim()) {
      out.push({
        id: `${baseId}-s`,
        role: "staff",
        text: row.replyText.trim(),
        at: typeof row.replyAt === "number" ? row.replyAt : Date.now(),
      });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

function normalizeUser(raw: Partial<User> & Pick<User, "phone"> & { human?: unknown }): User {
  return {
    phone: raw.phone,
    firstName: raw.firstName ?? "",
    lastName: raw.lastName ?? "",
    plan: raw.plan === "paid" ? "paid" : "free",
    planSince: raw.planSince ?? null,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : null,
    cars: Array.isArray(raw.cars) ? raw.cars : [],
    aiDate: raw.aiDate ?? "",
    aiCount: typeof raw.aiCount === "number" ? raw.aiCount : 0,
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    human: normalizeHuman(raw.human),
    reminders: Array.isArray(raw.reminders) ? raw.reminders : [],
    orderSeq: typeof raw.orderSeq === "number" ? raw.orderSeq : 1000,
    pendingAi: raw.pendingAi ?? null,
  };
}

function loadDb(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return emptyDb();
    const parsed = JSON.parse(raw) as DB;
    if (!parsed?.users) return emptyDb();
    const users: Record<string, User> = {};
    for (const [phone, entry] of Object.entries(parsed.users)) {
      if (!entry || typeof entry !== "object") continue;
      users[phone] = normalizeUser({ ...entry, phone: entry.phone || phone });
    }
    return { users, session: parsed.session ?? null };
  } catch {
    return emptyDb();
  }
}

function loadOtp(): OtpTicket | null {
  try {
    const raw = sessionStorage.getItem(OTP_KEY);
    if (!raw) return null;
    const ticket = JSON.parse(raw) as OtpTicket;
    if (!ticket?.phone || !ticket.code) return null;
    return ticket;
  } catch {
    return null;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function uid() {
  return crypto.randomUUID();
}

function usedToday(user: User) {
  return user.aiDate === tehranToday() ? user.aiCount : 0;
}

export function limitOf(user: User) {
  return user.plan === "paid" ? PAID_LIMIT : FREE_LIMIT;
}

export function activeCars(user: User) {
  return user.plan === "paid" ? user.cars : user.cars.slice(0, 1);
}

export function humanNeedsReply(user: User) {
  if (!user.human.length) return false;
  const last = user.human[user.human.length - 1];
  return last.role === "user";
}

function currentUser() {
  const phone = snapshot.db.session;
  return phone ? (snapshot.db.users[phone] ?? null) : null;
}

function notifyIfNeeded() {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const user = currentUser();
  if (!user || user.plan !== "paid") return;
  const due = user.reminders.filter((item) => daysUntil(item.date) <= 3);
  if (!due.length) return;
  const flag = `${NOTIFY_PREFIX}.${user.phone}.${tehranToday()}`;
  if (localStorage.getItem(flag)) return;
  try {
    new Notification("گاراژه", { body: `${due[0].title}`, lang: "fa" });
    localStorage.setItem(flag, "1");
  } catch {
    /* The browser can reject a notification without a user gesture. */
  }
}

function armTimers() {
  if (typeof window === "undefined") return;
  if (pendingTimer) window.clearTimeout(pendingTimer);
  pendingTimer = null;

  const phone = snapshot.db.session;
  const user = phone ? snapshot.db.users[phone] : null;

  if (user?.pendingAi && phone) {
    const readyAt = user.pendingAi.readyAt;
    const wait = Math.max(0, readyAt - Date.now());
    pendingTimer = window.setTimeout(() => {
      askLocked = false;
      update((prev) => {
        const current = prev.db.users[phone];
        if (!current?.pendingAi || current.pendingAi.readyAt !== readyAt) return prev;
        const answer = current.pendingAi;
        const next: User = {
          ...current,
          pendingAi: null,
          messages: [
            ...current.messages,
            {
              id: uid(),
              role: "assistant",
              text: answer.answer,
              at: Date.now(),
              carId: answer.carId,
            },
          ],
        };
        return { ...prev, db: { ...prev.db, users: { ...prev.db.users, [phone]: next } } };
      });
    }, wait);
  }

  const thinking = Boolean(user?.pendingAi);
  if (thinking && tickTimer === null) {
    tickTimer = window.setInterval(() => {
      snapshot = { ...snapshot, now: Date.now() };
      emit();
    }, 500);
  }
  if (!thinking && tickTimer !== null) {
    window.clearInterval(tickTimer);
    tickTimer = null;
  }
  if (!user?.pendingAi) askLocked = false;
  notifyIfNeeded();
}

function update(recipe: (prev: Snapshot) => Snapshot) {
  snapshot = recipe(snapshot);
  if (snapshot.ready) localStorage.setItem(DB_KEY, JSON.stringify(snapshot.db));
  armTimers();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClientSnapshot() {
  return snapshot;
}

function hydrateGarageStore() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  snapshot = { db: loadDb(), otp: loadOtp(), ready: true, now: Date.now() };
  armTimers();
  emit();
}

function getServerSnapshot() {
  return serverSnapshot;
}

type AskResult =
  | { ok: true }
  | { ok: false; reason: "quota" | "busy" | "empty" | "auth" };

type ProfileInput = { firstName: string; lastName: string; model: string };

type GarageContextValue = {
  ready: boolean;
  user: User | null;
  otp: OtpTicket | null;
  now: number;
  aiUsed: number;
  aiLimit: number;
  thinking: boolean;
  isAdmin: boolean;
  directory: User[];
  requestOtp: (phone: string) => OtpTicket;
  verifyOtp: (code: string) => "invalid" | "login" | "register";
  completeProfile: (input: ProfileInput) => boolean;
  logout: () => void;
  ask: (text: string, carId: string) => AskResult;
  sendHuman: (topic: string, body: string) => boolean;
  sendStaff: (targetPhone: string, text: string) => boolean;
  getMember: (phone: string) => User | null;
  addCar: (model: string, year: string) => "ok" | "plan" | "max" | "empty";
  updateCar: (id: string, model: string, year: string) => void;
  removeCar: (id: string) => void;
  addReminder: (input: Omit<Reminder, "id">) => boolean;
  removeReminder: (id: string) => void;
  seedReminders: () => void;
  upgrade: () => void;
  downgrade: () => void;
};

const GarageContext = createContext<GarageContextValue | null>(null);

function buildApi(snap: Snapshot): GarageContextValue {
  const phone = snap.db.session;
  const user = phone ? (snap.db.users[phone] ?? null) : null;
  const admin = Boolean(user && isAdminPhone(user.phone));
  const directory = Object.values(snap.db.users)
    .filter((entry) => !isAdminPhone(entry.phone))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

  const patch = (recipe: (current: User) => User) => {
    const session = snapshot.db.session;
    if (!session) return;
    update((prev) => {
      const current = prev.db.users[session];
      if (!current) return prev;
      return {
        ...prev,
        db: { ...prev.db, users: { ...prev.db.users, [session]: recipe(current) } },
      };
    });
  };

  return {
    ready: snap.ready,
    user,
    otp: snap.otp,
    now: snap.now,
    aiUsed: user ? usedToday(user) : 0,
    aiLimit: user ? limitOf(user) : FREE_LIMIT,
    thinking: Boolean(user?.pendingAi),
    isAdmin: admin,
    directory,
    requestOtp: (nextPhone) => {
      const ticket = {
        phone: nextPhone,
        code: String(10000 + Math.floor(Math.random() * 90000)),
        sentAt: Date.now(),
      };
      sessionStorage.setItem(OTP_KEY, JSON.stringify(ticket));
      update((prev) => ({ ...prev, otp: ticket }));
      return ticket;
    },
    verifyOtp: (code) => {
      const ticket = snapshot.otp;
      if (!ticket || ticket.code !== code.trim()) return "invalid";
      if (snapshot.db.users[ticket.phone]) {
        sessionStorage.removeItem(OTP_KEY);
        update((prev) => ({
          ...prev,
          otp: null,
          db: { ...prev.db, session: ticket.phone },
        }));
        return "login";
      }
      return "register";
    },
    completeProfile: ({ firstName, lastName, model }) => {
      const ticket = snapshot.otp;
      if (!ticket) return false;
      const car: Car = { id: uid(), model: model.trim(), year: "" };
      const nextUser: User = {
        phone: ticket.phone,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        plan: "free",
        planSince: null,
        createdAt: Date.now(),
        cars: [car],
        aiDate: tehranToday(),
        aiCount: 0,
        messages: [],
        human: [],
        reminders: [],
        orderSeq: 1000,
        pendingAi: null,
      };
      sessionStorage.removeItem(OTP_KEY);
      update((prev) => ({
        otp: null,
        ready: prev.ready,
        now: Date.now(),
        db: {
          session: ticket.phone,
          users: { ...prev.db.users, [ticket.phone]: nextUser },
        },
      }));
      return true;
    },
    logout: () => {
      askLocked = false;
      update((prev) => ({ ...prev, db: { ...prev.db, session: null } }));
    },
    ask: (text, carId) => {
      const session = snapshot.db.session;
      const current = session ? snapshot.db.users[session] : null;
      const prompt = text.trim();
      if (!session || !current) return { ok: false, reason: "auth" };
      if (prompt.length < 2) return { ok: false, reason: "empty" };
      if (askLocked || current.pendingAi) return { ok: false, reason: "busy" };
      if (usedToday(current) >= limitOf(current)) return { ok: false, reason: "quota" };
      const cars = activeCars(current);
      const car = cars.find((item) => item.id === carId) ?? cars[0];
      if (!car) return { ok: false, reason: "empty" };
      askLocked = true;
      const today = tehranToday();
      patch((currentUser) => ({
        ...currentUser,
        aiDate: today,
        aiCount: (currentUser.aiDate === today ? currentUser.aiCount : 0) + 1,
        messages: [
          ...currentUser.messages,
          { id: uid(), role: "user", text: prompt, at: Date.now(), carId: car.id },
        ],
        pendingAi: {
          answer: craftAnswer(prompt, car.model),
          carId: car.id,
          readyAt: Date.now() + THINK_MS,
        },
      }));
      return { ok: true };
    },
    sendHuman: (topic, body) => {
      const session = snapshot.db.session;
      const current = session ? snapshot.db.users[session] : null;
      if (!session || !current || isAdminPhone(current.phone) || body.trim().length < 4) return false;
      const message: HumanMessage = {
        id: uid(),
        role: "user",
        text: body.trim(),
        at: Date.now(),
        topic: topic.trim() || undefined,
      };
      patch((currentUser) => ({
        ...currentUser,
        human: [...currentUser.human, message],
      }));
      return true;
    },
    sendStaff: (targetPhone, text) => {
      const session = snapshot.db.session;
      const adminUser = session ? snapshot.db.users[session] : null;
      const prompt = text.trim();
      if (!session || !adminUser || !isAdminPhone(adminUser.phone) || prompt.length < 1) return false;
      const target = snapshot.db.users[targetPhone];
      if (!target || isAdminPhone(target.phone)) return false;
      update((prev) => {
        const member = prev.db.users[targetPhone];
        if (!member) return prev;
        return {
          ...prev,
          db: {
            ...prev.db,
            users: {
              ...prev.db.users,
              [targetPhone]: {
                ...member,
                human: [
                  ...member.human,
                  { id: uid(), role: "staff", text: prompt, at: Date.now() },
                ],
              },
            },
          },
        };
      });
      return true;
    },
    getMember: (targetPhone) => snapshot.db.users[targetPhone] ?? null,
    addCar: (model, year) => {
      const current = currentUser();
      if (!current || model.trim().length < 2) return "empty";
      if (current.plan !== "paid") return "plan";
      if (current.cars.length >= MAX_CARS) return "max";
      patch((currentUser) => ({
        ...currentUser,
        cars: [...currentUser.cars, { id: uid(), model: model.trim(), year: year.trim() }],
      }));
      return "ok";
    },
    updateCar: (id, model, year) => {
      if (model.trim().length < 2) return;
      patch((currentUser) => ({
        ...currentUser,
        cars: currentUser.cars.map((car) =>
          car.id === id ? { ...car, model: model.trim(), year: year.trim() } : car,
        ),
      }));
    },
    removeCar: (id) => {
      const current = currentUser();
      if (!current || current.cars.length < 2) return;
      patch((currentUser) => ({
        ...currentUser,
        cars: currentUser.cars.filter((car) => car.id !== id),
        reminders: currentUser.reminders.filter((item) => item.carId !== id),
      }));
    },
    addReminder: (input) => {
      const current = currentUser();
      if (!current || current.plan !== "paid" || !input.title.trim() || !input.date) return false;
      patch((currentUser) => ({
        ...currentUser,
        reminders: [
          ...currentUser.reminders,
          { ...input, title: input.title.trim(), note: input.note.trim(), id: uid() },
        ],
      }));
      return true;
    },
    removeReminder: (id) => {
      patch((currentUser) => ({
        ...currentUser,
        reminders: currentUser.reminders.filter((item) => item.id !== id),
      }));
    },
    seedReminders: () => {
      const current = currentUser();
      const carId = current?.cars[0]?.id;
      if (!current || current.plan !== "paid" || !carId) return;
      const presets = [
        { title: "تعویض روغن", date: addDaysIso(45) },
        { title: "تمدید بیمه", date: addDaysIso(120) },
        { title: "معاینه فنی", date: addDaysIso(200) },
      ].filter((item) => !current.reminders.some((saved) => saved.title === item.title));
      if (!presets.length) return;
      patch((currentUser) => ({
        ...currentUser,
        reminders: [
          ...currentUser.reminders,
          ...presets.map((item) => ({ id: uid(), carId, title: item.title, date: item.date, note: "" })),
        ],
      }));
    },
    upgrade: () => {
      patch((currentUser) => ({ ...currentUser, plan: "paid", planSince: Date.now() }));
    },
    downgrade: () => {
      patch((currentUser) => ({ ...currentUser, plan: "free", planSince: null }));
    },
  };
}

export function GarageProvider({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    hydrateGarageStore();
  }, []);
  const snap = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const api = useMemo(() => buildApi(snap), [snap]);
  return <GarageContext.Provider value={api}>{children}</GarageContext.Provider>;
}

export function useGarage() {
  const value = useContext(GarageContext);
  if (!value) throw new Error("useGarage must be used inside GarageProvider");
  return value;
}
