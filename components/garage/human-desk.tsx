"use client";

import { FormEvent, useState } from "react";
import { Pick } from "@/components/pick";
import { faDigits } from "@/lib/format";
import { HUMAN_TOPICS } from "@/lib/replies";
import { useGarage } from "@/lib/store";

export function HumanDesk() {
  const { user, sendHuman } = useGarage();
  const [topic, setTopic] = useState<(typeof HUMAN_TOPICS)[number]>(HUMAN_TOPICS[0]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  if (!user) return null;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const ok = sendHuman(topic, body);
    if (!ok) {
      setError("یک جمله درباره مشکل بنویس.");
      return;
    }
    setBody("");
    setError("");
  }

  return (
    <>
      <div>
        <p className="kicker">پشتیبانی</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>
          مشکل ماشینت را بنویس
        </h1>
        <p className="quiet">یک نفر از کارگاه می‌خواند و جواب می‌دهد — نه ربات.</p>
      </div>

      <form onSubmit={onSubmit} className="panel" style={{ display: "grid", gap: "0.75rem" }}>
        <Pick
          label="موضوع"
          value={topic}
          options={HUMAN_TOPICS.map((item) => ({ value: item, label: item }))}
          onChange={(next) => setTopic(next as (typeof HUMAN_TOPICS)[number])}
        />
        <label className="field">
          <span>چه مشکلی پیش آمده؟</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="مثلاً از کی شروع شده و موقع گاز بیشتر می‌شود یا نه"
          />
        </label>
        {error ? (
          <p className="alert" role="alert">
            {error}
          </p>
        ) : null}
        <button className="btn btn-brass" type="submit">
          ارسال پیام
        </button>
      </form>

      {user.human.map((note) => (
        <article className="order" key={note.id}>
          <div className="meta">
            <span>پیام {faDigits(String(note.no))}</span>
            <span>{note.replyAt ? "جواب آمده" : "در صف بررسی"}</span>
          </div>
          <h2 style={{ fontSize: "1.2rem", marginTop: "0.45rem" }}>{note.topic}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{note.body}</p>
          {note.replyAt ? (
            <div className="bubble bot" style={{ maxWidth: "100%" }}>
              <div className="meta">
                <span>پشتیبان کارگاه</span>
              </div>
              <p style={{ margin: "0.35rem 0 0", lineHeight: 1.85 }}>{note.replyText}</p>
            </div>
          ) : (
            <p className="quiet">پشتیبان دارد پیامت را می‌خواند.</p>
          )}
        </article>
      ))}
    </>
  );
}
