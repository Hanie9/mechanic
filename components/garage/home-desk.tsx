"use client";

import Link from "next/link";
import { CarIcon, Drop, Gear } from "@/components/icons";
import { faDigits, faNum } from "@/lib/format";
import { activeCars, useGarage } from "@/lib/store";

export function HomeDesk() {
  const { user, aiUsed, aiLimit } = useGarage();
  if (!user) return null;

  const cars = activeCars(user);
  const car = cars[0];
  const left = Math.max(0, aiLimit - aiUsed);
  const usedPct = aiLimit > 0 ? Math.min(100, Math.round((aiUsed / aiLimit) * 100)) : 0;
  const planLabel = user.plan === "paid" ? "ماهانه" : "رایگان";
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const initial = (user.firstName || "گ").slice(0, 1);

  return (
    <div className="home-stage">
      <header className="desk-intro home-intro">
        <p className="kicker">مدیریت حساب</p>
        <h1>سلام {user.firstName}</h1>
        <p className="lede desk-lede">وضعیت اشتراک و ماشینت را یک‌جا ببین.</p>
      </header>

      <article className="manage-card" aria-label="وضعیت حساب">
        <div className="manage-card-head">
          <div className="manage-identity">
            <span className="manage-avatar" aria-hidden="true">
              {initial}
            </span>
            <div>
              <h2>{fullName || user.firstName}</h2>
              <p className="quiet" dir="ltr">
                {faDigits(user.phone)}
              </p>
            </div>
          </div>
          <span className="manage-badge">{planLabel}</span>
        </div>

        <div className="manage-quota" aria-label="سهمیه سؤال امروز">
          <div className="manage-quota-top">
            <strong>
              {faNum(left)} سؤال مانده
            </strong>
            <span>
              از {faNum(aiLimit)} امروز
            </span>
          </div>
          <div
            className="manage-quota-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={aiLimit}
            aria-valuenow={left}
            aria-label="سؤال باقی‌مانده"
          >
            <span style={{ width: `${100 - usedPct}%` }} />
          </div>
          <p className="manage-quota-hint">
            امروز {faNum(aiUsed)} سؤال پرسیده‌ای
            {car ? ` · ${car.model}${car.year ? ` ${faDigits(car.year)}` : ""}` : ""}
          </p>
        </div>

        <dl className="manage-facts">
          <div>
            <dt>مدل ماشین</dt>
            <dd>{car ? car.model : "ثبت نشده"}</dd>
          </div>
          <div>
            <dt>سال ساخت</dt>
            <dd>{car?.year ? faDigits(car.year) : "—"}</dd>
          </div>
        </dl>
      </article>

      {!car ? (
        <article className="panel empty-bay">
          <h2>هنوز ماشینی نداری</h2>
          <p>با ثبت مدل، می‌تونی سؤال بپرسی و جواب بگیری.</p>
          <Link className="btn btn-brass" href="/garage/cars">
            افزودن ماشین
          </Link>
        </article>
      ) : null}

      <section className="manage-actions" aria-label="میانبرهای مدیریت">
        <p className="manage-section-label">تنظیمات سریع</p>
        <div className="home-shortcuts">
          <Link className="home-shortcut" href="/garage/plan">
            <span className="home-shortcut-ico" aria-hidden="true">
              <Gear size={18} />
            </span>
            <span>
              <strong>مدیریت اشتراک</strong>
              <small>
                {user.plan === "paid"
                  ? "طرح ماهانه فعال است"
                  : `رایگان · تا ${faNum(aiLimit)} سؤال در روز`}
              </small>
            </span>
            <span className="home-shortcut-go" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
              </svg>
            </span>
          </Link>

          <Link className="home-shortcut" href="/garage/cars">
            <span className="home-shortcut-ico" aria-hidden="true">
              <CarIcon size={18} />
            </span>
            <span>
              <strong>{car ? "ویرایش ماشین" : "ثبت ماشین"}</strong>
              <small>
                {car
                  ? cars.length > 1
                    ? `${faNum(cars.length)} ماشین ثبت‌شده`
                    : "مدل و سال را به‌روز کن"
                  : "مدل و سال را اضافه کن"}
              </small>
            </span>
            <span className="home-shortcut-go" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
              </svg>
            </span>
          </Link>

          {user.plan === "paid" ? (
            <Link className="home-shortcut" href="/garage/reminders">
              <span className="home-shortcut-ico" aria-hidden="true">
                <Drop size={18} />
              </span>
              <span>
                <strong>یادآورها</strong>
                <small>روغن، بیمه و سرویس‌های نزدیک</small>
              </span>
              <span className="home-shortcut-go" aria-hidden="true">
                <svg viewBox="0 0 16 16">
                  <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
                </svg>
              </span>
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
