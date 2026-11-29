"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CarArt } from "@/components/car-art";
import { faNum } from "@/lib/format";
import { MAX_CARS } from "@/lib/site";
import { activeCars, useGarage } from "@/lib/store";

export function CarsDesk() {
  const { user, addCar, updateCar, removeCar } = useGarage();
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  if (!user) return null;
  const usable = new Set(activeCars(user).map((car) => car.id));

  function onAdd(event: FormEvent) {
    event.preventDefault();
    const result = addCar(model, year);
    if (result === "plan") setError("در طرح آزاد فقط یک خودرو می‌ماند.");
    else if (result === "max") setError(`سقف خودرو ${faNum(MAX_CARS)} تا است.`);
    else if (result === "empty") setError("مدل را بنویس.");
    else {
      setModel("");
      setYear("");
      setError("");
    }
  }

  return (
    <>
      <div>
        <p className="kicker">خودروها</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>
          {user.plan === "paid" ? "چند ماشین، یک گاراژ" : "یک ماشین در طرح آزاد"}
        </h1>
      </div>

      {user.cars.map((car) => (
        <article className="ticket" key={car.id} style={{ opacity: usable.has(car.id) ? 1 : 0.55 }}>
          {editing === car.id ? (
            <form
              style={{ display: "grid", gap: "0.6rem" }}
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                updateCar(car.id, String(data.get("model") ?? ""), String(data.get("year") ?? ""));
                setEditing(null);
              }}
            >
              <label className="field">
                <span>مدل</span>
                <input name="model" defaultValue={car.model} required />
              </label>
              <label className="field">
                <span>سال، اگر می‌دانی</span>
                <input name="year" dir="ltr" inputMode="numeric" defaultValue={car.year} maxLength={4} />
              </label>
              <div className="store-row">
                <button className="btn btn-brass" type="submit">ذخیره</button>
                <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>انصراف</button>
              </div>
            </form>
          ) : (
            <>
              <div className="meta">
                <span>{usable.has(car.id) ? "فعال" : "خارج از طرح آزاد"}</span>
                {car.year ? <span>{faNum(Number(car.year))}</span> : null}
              </div>
              <div className="car-bay">
                <CarArt model={car.model} />
              </div>
              <h2 style={{ fontSize: "1.4rem", marginTop: "0.4rem" }}>{car.model}</h2>
              <div className="store-row" style={{ marginTop: "0.8rem" }}>
                <button className="btn btn-ghost" type="button" onClick={() => setEditing(car.id)}>ویرایش</button>
                {user.cars.length > 1 ? (
                  <button className="btn btn-ghost" type="button" onClick={() => removeCar(car.id)}>حذف</button>
                ) : null}
              </div>
            </>
          )}
        </article>
      ))}

      {user.plan === "paid" ? (
        <form className="panel" onSubmit={onAdd} style={{ display: "grid", gap: "0.7rem" }}>
          <h2 style={{ fontSize: "1.15rem" }}>خودروی بعدی</h2>
          <div className="car-bay">
            <CarArt model={model} />
          </div>
          <label className="field">
            <span>مدل</span>
            <input value={model} onChange={(event) => setModel(event.target.value)} placeholder="مثلاً تارا" />
          </label>
          <label className="field">
            <span>سال</span>
            <input dir="ltr" inputMode="numeric" maxLength={4} value={year} onChange={(event) => setYear(event.target.value.replace(/\D/g, "").slice(0, 4))} />
          </label>
          {error ? <p className="alert" role="alert">{error}</p> : null}
          <button className="btn btn-brass" type="submit">افزودن</button>
        </form>
      ) : (
        <article className="panel">
          <h2 style={{ fontSize: "1.2rem" }}>ماشین دوم این‌جا نمی‌نشیند</h2>
          <p>طرح آزاد یک خودرو دارد. با طرح ماهانه می‌توانی تا {faNum(MAX_CARS)} ماشین اضافه کنی.</p>
          <Link className="btn btn-brass" href="/garage/plan">باز کردن طرح ماهانه</Link>
        </article>
      )}
    </>
  );
}
