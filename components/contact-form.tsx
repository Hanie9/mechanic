"use client";

import { FormEvent, useState } from "react";
import { toEnDigits } from "@/lib/format";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = toEnDigits(String(data.get("phone") ?? "")).replace(/\D/g, "");
    const message = String(data.get("message") ?? "").trim();
    if (name.length < 2 || message.length < 8 || !/^09\d{9}$/.test(phone)) {
      setError("نام، شماره موبایل ۱۱ رقمی با ۰۹، و یک شرح کوتاه لازم است.");
      return;
    }
    setError("");
    setSent(true);
  }

  if (sent) {
    return (
      <div className="panel">
        <h2 style={{ fontSize: "1.4rem" }}>پیام روی میز کارگاه نشست</h2>
        <p className="quiet">در این نسخه پیام ذخیرهٔ سرور نمی‌شود. برای کار فوری با شماره کارگاه تماس بگیر.</p>
      </div>
    );
  }

  return (
    <form className="panel" onSubmit={onSubmit} style={{ display: "grid", gap: "0.8rem" }}>
      <label className="field">
        <span>نام</span>
        <input name="name" autoComplete="name" required />
      </label>
      <label className="field">
        <span>موبایل</span>
        <input name="phone" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="0912xxxxxxx" required />
      </label>
      <label className="field">
        <span>پیام</span>
        <textarea name="message" required placeholder="مثلاً برای نوبت بازدید یا همکاری" />
      </label>
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-brass" type="submit">
        فرستادن پیام
      </button>
    </form>
  );
}
