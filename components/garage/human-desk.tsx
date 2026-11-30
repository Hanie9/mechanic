"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { SendIcon, Wrench } from "@/components/icons";
import { HUMAN_TOPICS } from "@/lib/replies";
import { activeCars, useGarage } from "@/lib/store";
import { site } from "@/lib/site";

const topicPrompts = [
  { title: "صدا و لرزش", hint: "سوت، تق‌تق، لرزش", text: "از ماشین صدا یا لرزش غیرعادی می‌آید." },
  { title: "روغن و سرویس", hint: "چراغ روغن و کارکرد", text: "برای روغن و سرویس دوره‌ای راهنمایی می‌خواهم." },
  { title: "برق و باتری", hint: "استارت و دینام", text: "صبح‌ها استارت ضعیف می‌زند، ممکن است باتری باشد؟" },
  { title: "ترمز", hint: "سوت یا نرم شدن پدال", text: "ترمز رفتار عجیب دارد و نگرانم." },
] as const;

function formatClock(at?: number) {
  const date = typeof at === "number" ? new Date(at) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tehran",
  }).format(date);
}

export function HumanDesk() {
  const { user, sendHuman } = useGarage();
  const [topic, setTopic] = useState<(typeof HUMAN_TOPICS)[number]>(HUMAN_TOPICS[0]);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const messages = user?.human ?? [];
  const empty = Boolean(user && messages.length === 0);
  const waiting = messages.length > 0 && messages[messages.length - 1]?.role === "user";
  const car = user ? activeCars(user)[0] : undefined;
  const canSend = text.trim().length >= 4;

  useEffect(() => {
    if (empty) return;
    const scroller = stageRef.current;
    if (!scroller) return;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, [messages.length, waiting, empty]);

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(140, Math.max(48, node.scrollHeight))}px`;
  }, [text]);

  if (!user) return null;

  function send(event?: FormEvent, nextText = text, nextTopic = topic) {
    event?.preventDefault();
    if (!user) return;
    const ok = sendHuman(messages.length ? "" : nextTopic, nextText);
    if (!ok) {
      setNotice("یک جمله درباره مشکل بنویس.");
      return;
    }
    setText("");
    setNotice("");
  }

  function firePrompt(item: (typeof topicPrompts)[number]) {
    const matched = HUMAN_TOPICS.find((entry) => entry === item.title) ?? HUMAN_TOPICS[0];
    setTopic(matched);
    if (empty) {
      send(undefined, item.text, matched);
      return;
    }
    setText(item.text);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="chat-dock" dir="rtl">
      <div className="chat-scroll-clip">
        <div className="chat-scroll" ref={stageRef} aria-live="polite">
          <header className="chat-top">
            <div className="chat-top-main">
              <span className="chat-face" aria-hidden="true">
                <Wrench size={22} />
                <i className="chat-live" />
              </span>
              <div className="chat-top-copy">
                <div className="chat-top-title">
                  <h1>پشتیبانی انسانی</h1>
                  <span className="chat-status">{waiting ? "در صف" : "آنلاین"}</span>
                </div>
                <p>
                  کارگاه {site.name}
                  {car ? (
                    <>
                      {" "}
                      · <b>{car.model}</b>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
          </header>

          {empty ? (
            <div className="chat-welcome">
              <div className="chat-welcome-orb" aria-hidden="true">
                <span className="chat-face lg">
                  <Wrench size={28} />
                </span>
                <div className="chat-orbit-ring" />
              </div>
              <h2>مشکل ماشینت را بنویس</h2>
              <p>یک نفر از کارگاه می‌خواند و جواب می‌دهد — نه ربات.</p>
              <div className="chat-prompt-rail">
                {topicPrompts.map((item) => (
                  <button
                    key={item.title}
                    className="chat-prompt"
                    type="button"
                    onClick={() => firePrompt(item)}
                  >
                    <span className="chat-prompt-ico" aria-hidden="true">
                      <Wrench size={18} />
                    </span>
                    <span className="chat-prompt-copy">
                      <strong>{item.title}</strong>
                      <small>{item.hint}</small>
                    </span>
                    <span className="chat-prompt-go" aria-hidden="true">
                      <SendIcon size={18} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="chat-thread">
            {messages.map((message) => {
              const mine = message.role === "user";
              return (
                <article key={message.id} className={mine ? "chat-row mine" : "chat-row theirs"}>
                  {!mine ? (
                    <span className="chat-face sm" aria-hidden="true">
                      <Wrench size={14} />
                    </span>
                  ) : null}
                  <div className="chat-stack">
                    <div className="chat-meta">
                      <span>{mine ? "تو" : "پشتیبان کارگاه"}</span>
                      {message.topic ? <span className="chat-meta-car">{message.topic}</span> : null}
                      <time dateTime={new Date(message.at).toISOString()} dir="ltr">
                        {formatClock(message.at)}
                      </time>
                    </div>
                    <div className="chat-bubble" dir="auto">
                      {message.text}
                    </div>
                  </div>
                </article>
              );
            })}

            {waiting ? (
              <article className="chat-row theirs">
                <span className="chat-face sm pulse-soft" aria-hidden="true">
                  <Wrench size={14} />
                </span>
                <div className="chat-stack">
                  <div className="chat-meta">
                    <span>پشتیبان کارگاه</span>
                    <span>در حال خواندن</span>
                  </div>
                  <div className="chat-think">
                    <div className="chat-think-copy">
                      <strong>پیامت رسیده؛ منتظر جواب کارگاه باش.</strong>
                    </div>
                  </div>
                </div>
              </article>
            ) : null}
          </div>

          <div ref={endRef} />
        </div>
      </div>

      <form className="chat-composer" onSubmit={send}>
        {!empty ? (
          <div className="chat-quick" aria-label="موضوع سریع">
            {HUMAN_TOPICS.slice(0, 4).map((item) => (
              <button
                key={item}
                type="button"
                className="chat-chip"
                onClick={() => {
                  setTopic(item);
                  setText((prev) => prev || `${item}: `);
                  window.requestAnimationFrame(() => inputRef.current?.focus());
                }}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
        <div className="chat-composer-box">
          <textarea
            ref={inputRef}
            rows={1}
            dir="rtl"
            placeholder="نشانه یا مشکل ماشینت را بنویس…"
            value={text}
            aria-label="پیام برای پشتیبان"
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
                if (canSend) send();
              }
            }}
          />
          <button className="chat-send" type="submit" disabled={!canSend} aria-label="ارسال پیام">
            <SendIcon size={22} />
          </button>
        </div>
      </form>

      {notice ? (
        <p className="alert chat-notice" role="alert">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
