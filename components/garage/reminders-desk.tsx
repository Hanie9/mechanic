"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Pick } from "@/components/pick";
import { daysUntil, dueLabel, faNum, formatFaDate } from "@/lib/format";
import { PRICE } from "@/lib/site";
import { activeCars, useGarage } from "@/lib/store";

const titles = ["تعویض روغن", "تمدید بیمه", "معاینه فنی", "جابه‌جایی لاستیک", "فیلتر هوا"];

export function RemindersDesk() {
  const { user, addReminder, removeReminder, seedReminders } = useGarage();
  const [title, setTitle] = useState(titles[0]);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [carId, setCarId] = useState("");
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [message, setMessage] = useState("");
  if (!user) return null;

  if (user.plan !== "paid") {
    return (
      <>
        <div>
          <p className="kicker">یادآور</p>
          <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>این قفسه قفل است</h1>
          <p className="quiet">در نسخه رایگان یادآور سرویس نیست. اشتراک ماهانه {faNum(PRICE)} تومان است.</p>
        </div>
        <div className="lock panel">
          <ul className="list">
            <li>تعویض روغن، پیش از آنکه چراغ روشن شود</li>
            <li>بیمه و معاینه، چند روز مانده به تاریخ</li>
            <li>خبر روی همین دستگاه، اگر اجازه بدهی</li>
          </ul>
          <Link className="btn btn-brass" href="/garage/plan" style={{ marginTop: "1rem" }}>
            دیدن اشتراک ماهانه
          </Link>
        </div>
      </>
    );
  }

  const cars = activeCars(user);
  const selected = carId || cars[0]?.id || "";
  const items = [...user.reminders].sort((a, b) => a.date.localeCompare(b.date));

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const ok = addReminder({ title, date, note, carId: selected });
    setMessage(ok ? "" : "عنوان و تاریخ را پر کن.");
    if (ok) {
      setNote("");
      setDate("");
    }
  }

  async function enableAlerts() {
    if (typeof Notification === "undefined") {
      setPermission("unsupported");
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      const soon = items.find((item) => daysUntil(item.date) <= 3);
      new Notification("گاراژه", {
        body: soon ? `${soon.title} · ${formatFaDate(soon.date)}` : "خبر سرویس‌های نزدیک همین‌جا می‌آید.",
        lang: "fa",
      });
    }
  }

  return (
    <>
      <div>
        <p className="kicker">یادآور سرویس</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>قبل از خرابی خبر می‌دهد</h1>
      </div>
      <div className="store-row">
        <button className="btn btn-ghost" type="button" onClick={seedReminders}>چیدن سه یادآور پایه</button>
        <button className="btn btn-ghost" type="button" onClick={enableAlerts}>
          {permission === "granted" ? "اعلان روشن است" : "خبر روی همین دستگاه"}
        </button>
      </div>
      {permission === "unsupported" ? <p className="quiet">این مرورگر اعلان سیستمی ندارد. خبرها داخل زنگ بالا می‌مانند.</p> : null}

      <form className="panel" onSubmit={onSubmit} style={{ display: "grid", gap: "0.7rem" }}>
        <label className="field">
          <span>عنوان</span>
          <input list="reminder-titles" value={title} onChange={(event) => setTitle(event.target.value)} />
          <datalist id="reminder-titles">
            {titles.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </label>
        {cars.length > 1 ? (
          <Pick
            label="خودرو"
            value={selected}
            options={cars.map((car) => ({ value: car.id, label: car.model }))}
            onChange={setCarId}
          />
        ) : null}
        <label className="field">
          <span>تاریخ</span>
          <input dir="ltr" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <label className="field">
          <span>یادداشت</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="اختیاری" />
        </label>
        {message ? <p className="alert" role="alert">{message}</p> : null}
        <button className="btn btn-brass" type="submit">ثبت یادآور</button>
      </form>

      {items.length === 0 ? <p className="quiet">هنوز تاریخی نچیده‌ای.</p> : null}
      {items.map((item) => (
        <article className="ticket" key={item.id}>
          <div className="meta">
            <span>{dueLabel(item.date)}</span>
            <span>{formatFaDate(item.date)}</span>
          </div>
          <h2 style={{ fontSize: "1.3rem", marginTop: "0.4rem" }}>{item.title}</h2>
          <p className="quiet">{cars.find((car) => car.id === item.carId)?.model ?? "خودرو"}{item.note ? ` · ${item.note}` : ""}</p>
          <button className="btn btn-ghost" type="button" onClick={() => removeReminder(item.id)} style={{ marginTop: "0.7rem" }}>
            حذف
          </button>
        </article>
      ))}
    </>
  );
}
