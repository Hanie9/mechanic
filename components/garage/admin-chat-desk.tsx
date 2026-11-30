"use client";

import Link from "next/link";
import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SendIcon } from "@/components/icons";
import { faDigits, formatPhone } from "@/lib/format";
import { activeCars, humanNeedsReply, useGarage } from "@/lib/store";

const quickReplies = [
  "سلام، پیام‌ت رسید.",
  "مدل و سال رو بگو.",
  "فعلاً رانندگی سخت نکن.",
  "اگر چراغ روشن است بایست.",
] as const;

function formatTime(at: number) {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
  }).format(at);
}

function resetPageScroll() {
  const root = document.documentElement;
  const body = document.body;
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  root.scrollLeft = 0;
  body.scrollTop = 0;
  body.scrollLeft = 0;
}

export function AdminChatDesk({ phone }: { phone: string }) {
  const { isAdmin, getMember, sendStaff, directory } = useGarage();
  const member = getMember(phone) ?? directory.find((item) => item.phone === phone) ?? null;
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const openedPhoneRef = useRef<string | null>(null);

  const messages = member?.human ?? [];
  const empty = Boolean(member && messages.length === 0);

  useLayoutEffect(() => {
    resetPageScroll();
    const timers = [0, 50, 120, 250].map((ms) => window.setTimeout(resetPageScroll, ms));
    const frame = window.requestAnimationFrame(resetPageScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [phone]);

  useEffect(() => {
    const scroller = stageRef.current;
    if (!scroller) return;
    const firstOpen = openedPhoneRef.current !== phone;
    openedPhoneRef.current = phone;
    scroller.scrollTo({
      top: scroller.scrollHeight,
      behavior: firstOpen ? "auto" : "smooth",
    });
  }, [messages.length, phone]);

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(140, Math.max(48, node.scrollHeight))}px`;
  }, [text]);

  if (!isAdmin) {
    return (
      <article className="panel empty-bay">
        <h2>دسترسی نداری</h2>
        <Link className="btn btn-brass" href="/garage">
          بازگشت
        </Link>
      </article>
    );
  }

  if (!member) {
    return (
      <article className="panel empty-bay">
        <h2>کاربر پیدا نشد</h2>
        <Link className="btn btn-brass" href="/garage/support">
          برگشت به صندوق
        </Link>
      </article>
    );
  }

  const name = [member.firstName, member.lastName].filter(Boolean).join(" ") || "کاربر";
  const car = activeCars(member)[0];
  const waiting = humanNeedsReply(member);
  const initial = (member.firstName || "ک").slice(0, 1);
  const canSend = text.trim().length > 0;

  function onSubmit(event?: FormEvent, nextText = text) {
    event?.preventDefault();
    const ok = sendStaff(phone, nextText);
    if (!ok) {
      setError("یک جواب کوتاه بنویس.");
      return;
    }
    setText("");
    setError("");
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="chat-dock admin-chat-dock" dir="rtl">
      <header className="admin-chat-head">
        <Link className="admin-chat-back" href="/garage/support" aria-label="برگشت به صندوق">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.75 8h8M8.9 4.7 12.2 8l-3.3 3.3" />
          </svg>
        </Link>

        <span className="admin-card-avatar admin-chat-avatar" aria-hidden="true">
          {initial}
        </span>

        <div className="admin-chat-head-copy">
          <div className="admin-chat-head-top">
            <h1>{name}</h1>
            <span className={`admin-plan-tag${waiting ? " is-wait" : member.plan === "paid" ? " is-paid" : ""}`}>
              {waiting ? "منتظر جواب" : member.plan === "paid" ? "ماهانه" : "رایگان"}
            </span>
          </div>
          <p className="admin-chat-head-meta">
            <span dir="ltr">{formatPhone(member.phone)}</span>
            {car ? (
              <>
                {" · "}
                {car.model}
                {car.year ? ` ${faDigits(car.year)}` : ""}
              </>
            ) : null}
          </p>
        </div>
      </header>

      <div className="chat-scroll-clip">
        <div className="chat-scroll" ref={stageRef} aria-live="polite">
          <div className="chat-thread">
            {empty ? (
              <div className="admin-chat-empty">
                <span className="admin-card-avatar admin-chat-empty-avatar" aria-hidden="true">
                  {initial}
                </span>
                <h2>گفتگو با {name}</h2>
                <p>هنوز پیامی رد و بدل نشده. اولین جواب رو بفرست یا منتظر سؤال کاربر بمون.</p>
              </div>
            ) : null}

            {messages.map((message) => {
              const mine = message.role === "staff";
              return (
                <article key={message.id} className={mine ? "chat-row mine" : "chat-row theirs"}>
                  {!mine ? (
                    <span className="chat-face sm admin-user-face" aria-hidden="true">
                      {initial}
                    </span>
                  ) : null}
                  <div className="chat-stack">
                    <div className="chat-meta">
                      <span>{mine ? "تو" : name}</span>
                      {message.topic ? <span className="chat-meta-car">{message.topic}</span> : null}
                      <time dateTime={new Date(message.at).toISOString()}>{formatTime(message.at)}</time>
                    </div>
                    <div className="chat-bubble" dir="auto">
                      {message.text}
                    </div>
                  </div>
                </article>
              );
            })}
            <div ref={endRef} />
          </div>
        </div>
      </div>

      <form className="chat-composer" onSubmit={onSubmit}>
        <div className="chat-quick admin-chat-quick" aria-label="پاسخ سریع">
          {quickReplies.map((item) => (
            <button
              key={item}
              type="button"
              className="chat-chip"
              onClick={() => {
                setText(item);
                window.requestAnimationFrame(() => inputRef.current?.focus());
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {error ? (
          <p className="alert chat-notice" role="alert">
            {error}
          </p>
        ) : null}

        <div className="chat-composer-box">
          <textarea
            ref={inputRef}
            rows={1}
            dir="rtl"
            value={text}
            placeholder="جواب پشتیبان رو بنویس…"
            aria-label="جواب برای کاربر"
            onChange={(event) => setText(event.target.value)}
            onFocus={() => document.documentElement.classList.add("kb-open")}
            onBlur={() => {
              window.setTimeout(() => {
                const active = document.activeElement;
                const stillField =
                  active instanceof HTMLElement &&
                  (active.tagName === "TEXTAREA" || active.tagName === "INPUT" || active.isContentEditable);
                if (!stillField) document.documentElement.classList.remove("kb-open");
              }, 160);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                if (canSend) onSubmit();
              }
            }}
          />
          <button className="chat-send" type="submit" disabled={!canSend} aria-label="ارسال جواب">
            <SendIcon size={22} />
          </button>
        </div>
      </form>
    </div>
  );
}
