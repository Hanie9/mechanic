"use client";

import Link from "next/link";
import { faDigits, faNum, formatPhone, formatRelative, tehranToday } from "@/lib/format";
import { PRICE } from "@/lib/site";
import { activeCars, humanNeedsReply, useGarage } from "@/lib/store";

export function AdminStatsDesk() {
  const { directory } = useGarage();
  const paid = directory.filter((user) => user.plan === "paid");
  const free = directory.filter((user) => user.plan === "free");
  const revenue = paid.length * PRICE;
  const pending = directory.filter(humanNeedsReply).length;
  const today = tehranToday();
  const aiToday = directory.reduce(
    (sum, user) => sum + (user.aiDate === today ? user.aiCount : 0),
    0,
  );
  const total = directory.length || 1;
  const paidPct = Math.round((paid.length / total) * 100);
  const freePct = 100 - paidPct;
  const users = [...directory].sort((a, b) => {
    const aWait = humanNeedsReply(a) ? 1 : 0;
    const bWait = humanNeedsReply(b) ? 1 : 0;
    if (aWait !== bWait) return bWait - aWait;
    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  });

  return (
    <div className="admin-stage">
      <header className="desk-intro home-intro admin-intro">
        <p className="kicker">پنل ادمین</p>
        <h1>آمار گاراژه</h1>
        <p className="lede desk-lede">نمای زنده کاربران و درآمد روی همین دستگاه.</p>
      </header>

      <section className="admin-hero" aria-label="خلاصه درآمد">
        <div className="admin-hero-glow" aria-hidden="true" />
        <p className="admin-hero-label">درآمد تخمینی ماهانه</p>
        <p className="admin-hero-value">
          <b>{faNum(revenue)}</b>
          <span>تومان</span>
        </p>
        <p className="admin-hero-note">
          {faNum(paid.length)} اشتراک ماهانه × {faNum(PRICE)} تومان
        </p>

        <div className="admin-mix" aria-label="ترکیب طرح‌ها">
          <div className="admin-mix-head">
            <span>
              ماهانه <b>{faNum(paid.length)}</b>
            </span>
            <span>
              رایگان <b>{faNum(free.length)}</b>
            </span>
          </div>
          <div
            className="admin-mix-track"
            role="img"
            aria-label={`${faNum(paidPct)} درصد ماهانه، ${faNum(freePct)} درصد رایگان`}
          >
            <i style={{ width: `${paidPct}%` }} />
            <em style={{ width: `${freePct}%` }} />
          </div>
        </div>
      </section>

      <div className="admin-kpi" aria-label="شاخص‌های سریع">
        <article className="admin-kpi-card">
          <span className="admin-kpi-label">کاربران</span>
          <strong>{faNum(directory.length)}</strong>
          <small>ثبت‌نام‌شده</small>
        </article>
        <article className={`admin-kpi-card${pending > 0 ? " is-hot" : ""}`}>
          <span className="admin-kpi-label">صف</span>
          <strong>{faNum(pending)}</strong>
          <small>منتظر پاسخ</small>
        </article>
        <article className="admin-kpi-card">
          <span className="admin-kpi-label">امروز</span>
          <strong>{faNum(aiToday)}</strong>
          <small>سؤال هوشمند</small>
        </article>
        <article className="admin-kpi-card">
          <span className="admin-kpi-label">ماهانه</span>
          <strong>{faNum(paidPct)}٪</strong>
          <small>سهم پولی</small>
        </article>
      </div>

      <section className="admin-section" aria-label="فهرست کاربران">
        <div className="admin-section-head">
          <h2>فهرست کاربران</h2>
          <span>{faNum(users.length)} نفر</span>
        </div>

        {users.length === 0 ? (
          <article className="panel empty-bay">
            <h2>هنوز کاربری نیست</h2>
            <p>ثبت‌نام‌های همین مرورگر اینجا دیده می‌شوند.</p>
          </article>
        ) : (
          <div className="admin-card-list" role="list">
            {users.map((member) => {
              const car = activeCars(member)[0];
              const name = [member.firstName, member.lastName].filter(Boolean).join(" ") || "بدون نام";
              const waiting = humanNeedsReply(member);
              const hasChat = member.human.length > 0;
              const body = (
                <>
                  <span className="admin-card-avatar" aria-hidden="true">
                    {(member.firstName || "ک").slice(0, 1)}
                  </span>
                  <span className="admin-card-body">
                    <span className="admin-card-top">
                      <strong>{name}</strong>
                      <span className={`admin-plan-tag${member.plan === "paid" ? " is-paid" : ""}`}>
                        {member.plan === "paid" ? "ماهانه" : "رایگان"}
                      </span>
                    </span>
                    <span className="admin-card-phone" dir="ltr">
                      {formatPhone(member.phone)}
                    </span>
                    <span className="admin-card-chips">
                      <span>{car ? `${car.model}${car.year ? ` ${faDigits(car.year)}` : ""}` : "بدون ماشین"}</span>
                      <span>{member.createdAt ? formatRelative(member.createdAt) : "—"}</span>
                      {waiting ? <span className="is-wait">منتظر پاسخ</span> : null}
                    </span>
                  </span>
                  <span className={`admin-card-go${hasChat ? "" : " is-empty"}`} aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
                    </svg>
                  </span>
                </>
              );

              return hasChat ? (
                <Link
                  key={member.phone}
                  className={`admin-card${waiting ? " is-waiting" : ""}`}
                  href={`/garage/support/${member.phone}`}
                  role="listitem"
                  onClick={() => {
                    window.scrollTo(0, 0);
                    document.documentElement.scrollTop = 0;
                    document.body.scrollTop = 0;
                  }}
                >
                  {body}
                </Link>
              ) : (
                <article
                  key={member.phone}
                  className={`admin-card${waiting ? " is-waiting" : ""}`}
                  role="listitem"
                >
                  {body}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
