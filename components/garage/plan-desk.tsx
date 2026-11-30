"use client";

import { useState } from "react";
import { Check } from "@/components/icons";
import { faNum } from "@/lib/format";
import { FREE_LIMIT, PAID_LIMIT, PRICE } from "@/lib/site";
import { useGarage } from "@/lib/store";

export function PlanDesk() {
  const { user, upgrade, downgrade } = useGarage();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const since = user.planSince
    ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" }).format(user.planSince)
    : null;

  return (
    <>
      <div>
        <p className="kicker">اشتراک</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>
          {user.plan === "paid" ? "اشتراک ماهانه داری" : "الان نسخه رایگان داری"}
        </h1>
        <p className="quiet">ساده بگو: رایگان برای شروع، ماهانه اگه بیشتر سؤال می‌پرسی.</p>
      </div>

      <div className="two">
        <article className={user.plan === "free" ? "plan featured" : "plan"}>
          <h2 style={{ fontSize: "1.3rem" }}>رایگان</h2>
          <div className="price">
            ۰ <span>تومان</span>
          </div>
          <ul className="list">
            <li>
              <Check /> یه ماشین
            </li>
            <li>
              <Check /> روزی {faNum(FREE_LIMIT)} سؤال
            </li>
            <li>
              <Check /> پیام به پشتیبان
            </li>
          </ul>
        </article>
        <article className={user.plan === "paid" ? "plan featured" : "plan"}>
          <h2 style={{ fontSize: "1.3rem" }}>ماهانه</h2>
          <div className="price">
            {faNum(PRICE)} <span>تومان</span>
          </div>
          <ul className="list">
            <li>
              <Check /> چند تا ماشین
            </li>
            <li>
              <Check /> روزی {faNum(PAID_LIMIT)} سؤال
            </li>
            <li>
              <Check /> یادآور سرویس
            </li>
          </ul>
        </article>
      </div>

      {user.plan === "free" ? (
        <article className="panel">
          {open ? (
            <>
              <h2 style={{ fontSize: "1.3rem" }}>فعال‌سازی آزمایشی</h2>
              <p>
                تو نسخه واقعی ماهانه {faNum(PRICE)} تومان کم می‌شه. اینجا فقط رو همین دستگاه باز می‌شه و
                پولی جابه‌جا نمی‌شه.
              </p>
              <div className="store-row">
                <button
                  className="btn btn-brass"
                  type="button"
                  onClick={() => {
                    upgrade();
                    setOpen(false);
                  }}
                >
                  اشتراک رو باز کن
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>
                  بیخیال
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: "1.25rem" }}>اشتراک ماهانه رو باز کن</h2>
              <p>برای کسی که بیشتر سؤال می‌پرسه یا چند تا ماشین داره.</p>
              <button className="btn btn-brass" type="button" onClick={() => setOpen(true)}>
                ادامه با {faNum(PRICE)} تومان
              </button>
            </>
          )}
        </article>
      ) : (
        <article className="panel">
          <p>
            {since ? `از ${since} رو این دستگاه فعاله.` : "رو این دستگاه فعاله."} مدیریت اشتراک واقعی بعداً
            وصل می‌شه.
          </p>
          <button className="btn btn-ghost" type="button" onClick={downgrade}>
            برگرد آزمایشی به رایگان
          </button>
        </article>
      )}
    </>
  );
}
