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
        <p className="kicker">طرح</p>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginTop: "0.3rem" }}>
          {user.plan === "paid" ? "نوبت ماهانه باز است" : "الان روی نوبت آزاد هستی"}
        </h1>
      </div>

      <div className="two">
        <article className={user.plan === "free" ? "plan featured" : "plan"}>
          <h2 style={{ fontSize: "1.3rem" }}>آزاد</h2>
          <div className="price">۰ <span>تومان</span></div>
          <ul className="list">
            <li><Check /> یک خودرو</li>
            <li><Check /> {faNum(FREE_LIMIT)} پرسش در روز</li>
            <li><Check /> میز انسان</li>
          </ul>
        </article>
        <article className={user.plan === "paid" ? "plan featured" : "plan"}>
          <h2 style={{ fontSize: "1.3rem" }}>ماهانه</h2>
          <div className="price">{faNum(PRICE)} <span>تومان</span></div>
          <ul className="list">
            <li><Check /> چند خودرو</li>
            <li><Check /> {faNum(PAID_LIMIT)} پرسش در روز</li>
            <li><Check /> یادآور و خبر</li>
          </ul>
        </article>
      </div>

      {user.plan === "free" ? (
        <article className="panel">
          {open ? (
            <>
              <h2 style={{ fontSize: "1.3rem" }}>فعال‌سازی آزمایشی</h2>
              <p>مبلغ {faNum(PRICE)} تومان در نسخه واقعی ماهانه کم می‌شود. اینجا فقط طرح روی همین دستگاه باز می‌شود و پولی جابه‌جا نمی‌شود.</p>
              <div className="store-row">
                <button
                  className="btn btn-brass"
                  type="button"
                  onClick={() => {
                    upgrade();
                    setOpen(false);
                  }}
                >
                  باز کردن طرح
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>انصراف</button>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: "1.25rem" }}>ماهانه را باز کن</h2>
              <p>برای خانواده یا کسی که بیشتر از یک ماشین دارد.</p>
              <button className="btn btn-brass" type="button" onClick={() => setOpen(true)}>
                ادامه با {faNum(PRICE)} تومان
              </button>
            </>
          )}
        </article>
      ) : (
        <article className="panel">
          <p>{since ? `از ${since} روی این دستگاه فعال است.` : "روی این دستگاه فعال است."} مدیریت اشتراک واقعی بعداً وصل می‌شود.</p>
          <button className="btn btn-ghost" type="button" onClick={downgrade}>
            برگشت آزمایشی به طرح آزاد
          </button>
        </article>
      )}
    </>
  );
}
