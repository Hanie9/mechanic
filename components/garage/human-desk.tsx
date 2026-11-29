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
      setError("شرح را کمی بلندتر بنویس، دست‌کم یک جمله.");
      return;
    }
    setBody("");
    setError("");
  }

  return (
    <>
      <div>
        <p className="kicker">میز انسان</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>برگه کار برای کارگاه</h1>
        <p className="quiet">این میز جدا از یار است. جواب را پشتیبانی کارگاه می‌نویسد، نه مدل هوشمند.</p>
      </div>

      <form onSubmit={onSubmit} className="panel" style={{ display: "grid", gap: "0.75rem" }}>
        <Pick
          label="موضوع"
          value={topic}
          options={HUMAN_TOPICS.map((item) => ({ value: item, label: item }))}
          onChange={(next) => setTopic(next as (typeof HUMAN_TOPICS)[number])}
        />
        <label className="field">
          <span>شرح</span>
          <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="از کی شروع شده و موقع گاز بیشتر می‌شود یا نه" />
        </label>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        <button className="btn btn-brass" type="submit">ثبت برگه</button>
      </form>

      {user.human.map((note) => (
        <article className="order" key={note.id}>
          <div className="meta">
            <span>برگه {faDigits(String(note.no))}</span>
            <span>{note.replyAt ? "پاسخ کارگاه" : "در حال خواندن"}</span>
          </div>
          <h2 style={{ fontSize: "1.2rem", marginTop: "0.45rem" }}>{note.topic}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{note.body}</p>
          {note.replyAt ? (
            <div className="bubble bot" style={{ maxWidth: "100%" }}>
              <div className="meta"><span>میز کارگاه</span></div>
              <p style={{ margin: "0.35rem 0 0", lineHeight: 1.85 }}>{note.replyText}</p>
            </div>
          ) : (
            <p className="quiet">میز کارگاه دارد شرح را می‌خواند.</p>
          )}
        </article>
      ))}
    </>
  );
}
