"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Drop, Gear, SendIcon, Spark, Wrench } from "@/components/icons";
import { Pick } from "@/components/pick";
import { faNum } from "@/lib/format";
import { THINK_MS, site } from "@/lib/site";
import { activeCars, useGarage } from "@/lib/store";

const phrases = [
  "داره نشانه رو می‌خونه…",
  "با مدل ماشینت جور می‌کنه…",
  "حدس رو از هشدار جدا می‌کنه…",
  "جواب روشن می‌نویسه…",
];

const prompts = [
  {
    title: "چراغ روغن",
    hint: "همین حالا چه کنم؟",
    text: "چراغ روغن روشن شده، همین حالا چه کنم؟",
    icon: "drop" as const,
  },
  {
    title: "سوت ترمز",
    hint: "لنت یا دیسک؟",
    text: "ترمز موقع ایستادن سوت می‌کشد.",
    icon: "wrench" as const,
  },
  {
    title: "سوت موتور",
    hint: "تسمه و هرزگرد",
    text: "از موتور صدای سوت می‌آید.",
    icon: "gear" as const,
  },
  {
    title: "استارت ضعیف",
    hint: "باتری و دینام",
    text: "صبح‌ها استارت ضعیف می‌زند، ممکن است باتری باشد؟",
    icon: "spark" as const,
  },
];

function PromptIcon({ kind }: { kind: (typeof prompts)[number]["icon"] }) {
  if (kind === "drop") return <Drop size={18} />;
  if (kind === "wrench") return <Wrench size={18} />;
  if (kind === "gear") return <Gear size={18} />;
  return <Spark size={18} />;
}

function Stream({ text }: { text: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const timer = window.setTimeout(() => setCount(text.length), 0);
      return () => window.clearTimeout(timer);
    }
    let frame = 0;
    let shown = 0;
    const step = () => {
      shown = Math.min(text.length, shown + 4);
      setCount(shown);
      if (shown < text.length) frame = window.setTimeout(step, 28);
    };
    frame = window.setTimeout(step, 28);
    return () => window.clearTimeout(frame);
  }, [text]);

  return (
    <>
      {text.slice(0, count)}
      {count < text.length ? <span className="caret" aria-hidden="true" /> : null}
    </>
  );
}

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

export function AiDesk() {
  const { ready, user, now, aiUsed, aiLimit, thinking, ask } = useGarage();
  const [text, setText] = useState("");
  const [carId, setCarId] = useState("");
  const [notice, setNotice] = useState("");
  const [tracked, setTracked] = useState<string | null>(null);
  const [liveId, setLiveId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cars = user ? activeCars(user) : [];
  const selected = carId || cars[0]?.id || "";
  const messages = user?.messages ?? [];
  const last = messages[messages.length - 1];
  const left = Math.max(0, aiLimit - aiUsed);
  const carLabel = cars.find((car) => car.id === selected)?.model;
  const empty = Boolean(user && messages.length === 0 && !thinking);
  const canSend = !thinking && text.trim().length >= 2 && left > 0;

  useEffect(() => {
    if (!ready) return;
    if (tracked === null) {
      setTracked(last?.id ?? "");
      return;
    }
    if (last?.role === "assistant" && last.id !== tracked) {
      setTracked(last.id);
      setLiveId(last.id);
    }
  }, [ready, last, tracked]);

  useEffect(() => {
    if (empty) return;
    const scroller = stageRef.current;
    const end = endRef.current;
    if (!scroller || !end) return;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, [user?.messages.length, thinking, empty, left]);

  useEffect(() => {
    const pending = user?.pendingAi;
    const bar = barRef.current;
    if (!pending || !bar) return;
    const elapsed = Date.now() - (pending.readyAt - THINK_MS);
    bar.style.animationDelay = `-${Math.max(0, Math.min(THINK_MS, elapsed))}ms`;
  }, [user?.pendingAi]);

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(140, Math.max(48, node.scrollHeight))}px`;
  }, [text]);

  if (!user) return null;

  const elapsed = user.pendingAi ? now - (user.pendingAi.readyAt - THINK_MS) : 0;
  const phrase = phrases[Math.min(phrases.length - 1, Math.floor(Math.max(0, elapsed) / 2500))] ?? phrases[0];
  const progress = Math.min(100, Math.max(0, (elapsed / THINK_MS) * 100));

  function send(event?: FormEvent, nextText = text) {
    event?.preventDefault();
    const result = ask(nextText, selected);
    if (!result.ok) {
      setNotice(result.reason === "quota" ? "سؤال امروز تموم شده." : "هنوز جواب قبلی داره میاد.");
      return;
    }
    setText("");
    setNotice("");
  }

  function firePrompt(prompt: string) {
    if (thinking || left === 0) {
      setText(prompt);
      window.requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    send(undefined, prompt);
  }

  const quotaDone = left === 0 && !thinking;

  return (
    <div className="chat-dock" dir="rtl">
      <div className="chat-scroll-clip">
      <div className="chat-scroll" ref={stageRef} aria-live="polite">
        <header className="chat-top">
          <div className="chat-top-main">
            <span className="chat-face" aria-hidden="true">
              <Spark size={22} />
              <i className="chat-live" />
            </span>
            <div className="chat-top-copy">
              <div className="chat-top-title">
                <h1>{site.assistant}</h1>
                <span className="chat-status">آنلاین</span>
              </div>
              <p>
                همراه ماشینت تو {site.name}
                {carLabel ? (
                  <>
                    {" "}
                    · <b>{carLabel}</b>
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <div className="chat-meter" aria-label={`سؤال امروز: ${faNum(left)} مانده از ${faNum(aiLimit)}`}>
            <div className="chat-meter-row">
              <span>سؤال امروز</span>
              <bdi>
                {faNum(left)} از {faNum(aiLimit)}
              </bdi>
            </div>
            <div className="chat-meter-track" aria-hidden="true">
              <i style={{ width: `${aiLimit === 0 ? 0 : Math.min(100, (left / aiLimit) * 100)}%` }} />
            </div>
          </div>
        </header>

        {cars.length > 1 ? (
          <div className="chat-car-pick">
            <Pick
              label="ماشین این گفتگو"
              value={selected}
              options={cars.map((car) => ({ value: car.id, label: car.model }))}
              onChange={setCarId}
            />
          </div>
        ) : null}

        {empty ? (
          <div className="chat-welcome">
            <div className="chat-welcome-orb" aria-hidden="true">
              <span className="chat-face lg">
                <Spark size={28} />
              </span>
              <div className="chat-orbit-ring" />
            </div>
            <h2>سلام؛ من {site.assistant}‌ام</h2>
            <p>
              چراغ، صدا، لرزش یا بو رو بگو. جواب ساده می‌دم. اگه جدی بود، می‌گم با پشتیبان حرف بزن.
            </p>
            <div className="chat-prompt-rail">
              {prompts.map((item) => (
                <button
                  key={item.title}
                  className="chat-prompt"
                  type="button"
                  onClick={() => firePrompt(item.text)}
                >
                  <span className="chat-prompt-ico" aria-hidden="true">
                    <PromptIcon kind={item.icon} />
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
            const model = cars.find((car) => car.id === message.carId)?.model ?? "";
            return (
              <article key={message.id} className={mine ? "chat-row mine" : "chat-row theirs"}>
                {!mine ? (
                  <span className="chat-face sm" aria-hidden="true">
                    <Spark size={14} />
                  </span>
                ) : null}
                <div className="chat-stack">
                  <div className="chat-meta">
                    <span>{mine ? "تو" : site.assistant}</span>
                    {model ? <span className="chat-meta-car">{model}</span> : null}
                    <time dateTime={new Date(message.at).toISOString()} dir="ltr">
                      {formatClock(message.at)}
                    </time>
                  </div>
                  <div className="chat-bubble" dir="auto">
                    {message.role === "assistant" && message.id === liveId ? (
                      <Stream text={message.text} />
                    ) : (
                      message.text
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {thinking ? (
            <article className="chat-row theirs">
              <span className="chat-face sm pulse-soft" aria-hidden="true">
                <Spark size={14} />
              </span>
              <div className="chat-stack">
                <div className="chat-meta">
                  <span>{site.assistant}</span>
                  <span>در حال فکر</span>
                </div>
                <div className="chat-think">
                  <div className="chat-think-visual" aria-hidden="true">
                    <div className="orbit">
                      <div className="orbit-spin">
                        <span style={{ ["--a" as string]: "0deg" }}>
                          <Gear size={14} />
                        </span>
                        <span style={{ ["--a" as string]: "120deg" }}>
                          <Spark size={14} />
                        </span>
                        <span style={{ ["--a" as string]: "240deg" }}>
                          <Drop size={14} />
                        </span>
                      </div>
                      <div className="piston">
                        <b />
                        <i />
                      </div>
                    </div>
                  </div>
                  <div className="chat-think-copy">
                    <strong>{phrase}</strong>
                    <div className="chat-think-track" aria-hidden="true">
                      <span ref={barRef} style={{ ["--think" as string]: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ) : null}
        </div>

        <div ref={endRef} />
      </div>
      </div>

      {quotaDone ? (
        <div className="chat-limit" role="status">
          <h2>سؤال امروز تموم شد</h2>
          <p>
            {user.plan === "paid"
              ? "فردا دوباره ده تا سؤال داری. تا اون موقع می‌تونی به پشتیبان پیام بدی."
              : "فردا یه سؤال تازه داری، یا اشتراک ماهانه بگیر تا هر روز ده تا سؤال داشته باشی."}
          </p>
          <div className="chat-limit-actions">
            {user.plan === "free" ? (
              <Link className="btn btn-brass" href="/garage/plan">
                اشتراک ماهانه رو ببین
              </Link>
            ) : null}
            <Link className="btn btn-ghost" href="/garage/human">
              پیام به پشتیبان
            </Link>
          </div>
        </div>
      ) : (
        <form className="chat-composer" onSubmit={send}>
          {!empty && left > 0 ? (
            <div className="chat-quick" aria-label="پیشنهاد سریع">
              {prompts.slice(0, 3).map((item) => (
                <button key={item.title} type="button" className="chat-chip" onClick={() => firePrompt(item.text)} disabled={thinking}>
                  {item.title}
                </button>
              ))}
            </div>
          ) : null}
          <div className="chat-composer-box">
            <textarea
              ref={inputRef}
              rows={1}
              dir="rtl"
              placeholder="نشانه ماشینت رو بنویس…"
              value={text}
              disabled={thinking}
              aria-label="پیام برای دستیار"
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
      )}

      {notice ? (
        <p className="alert chat-notice" role="alert">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
