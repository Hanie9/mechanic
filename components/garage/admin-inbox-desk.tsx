"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChatIcon } from "@/components/icons";
import { faNum, formatPhone, formatRelative } from "@/lib/format";
import { activeCars, humanNeedsReply, useGarage } from "@/lib/store";

type Filter = "all" | "waiting";

export function AdminInboxDesk() {
  const { directory, isAdmin } = useGarage();
  const [filter, setFilter] = useState<Filter>("waiting");

  const threads = useMemo(
    () =>
      directory
        .filter((member) => member.human.length > 0)
        .map((member) => {
          const last = member.human[member.human.length - 1];
          return {
            member,
            last,
            waiting: humanNeedsReply(member),
          };
        })
        .sort((a, b) => {
          if (a.waiting !== b.waiting) return a.waiting ? -1 : 1;
          return b.last.at - a.last.at;
        }),
    [directory],
  );

  if (!isAdmin) return null;

  const waitingCount = threads.filter((item) => item.waiting).length;
  const visible = filter === "waiting" ? threads.filter((item) => item.waiting) : threads;

  return (
    <div className="admin-stage">
      <header className="desk-intro home-intro">
        <p className="kicker">پشتیبانی انسانی</p>
        <h1>صندوق پیام‌ها</h1>
        <p className="lede desk-lede">
          {waitingCount > 0
            ? `${faNum(waitingCount)} گفتگو منتظر جواب توست.`
            : "صف خلوت است؛ وقتی پیام جدید بیاید اینجا می‌بینی."}
        </p>
      </header>

      {threads.length > 0 ? (
        <div className="admin-inbox-tools" role="tablist" aria-label="فیلتر صندوق">
          <button
            type="button"
            role="tab"
            className={`admin-filter${filter === "waiting" ? " is-on" : ""}`}
            aria-selected={filter === "waiting"}
            onClick={() => setFilter("waiting")}
          >
            منتظر پاسخ
            {waitingCount > 0 ? <b>{faNum(waitingCount)}</b> : null}
          </button>
          <button
            type="button"
            role="tab"
            className={`admin-filter${filter === "all" ? " is-on" : ""}`}
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
          >
            همه
            <b>{faNum(threads.length)}</b>
          </button>
        </div>
      ) : null}

      {threads.length === 0 ? (
        <article className="panel empty-bay admin-empty">
          <span className="admin-empty-ico" aria-hidden="true">
            <ChatIcon size={28} />
          </span>
          <h2>هنوز پیامی نیامده</h2>
          <p>وقتی کاربر از مسیر پشتیبانی انسانی سؤال بفرستد، اینجا ظاهر می‌شود.</p>
        </article>
      ) : visible.length === 0 ? (
        <article className="panel empty-bay admin-empty">
          <h2>صف منتظر خالی است</h2>
          <p>همه گفتگوها جواب داده شده‌اند. برای دیدن همه، فیلتر «همه» را بزن.</p>
          <button className="btn btn-ghost" type="button" onClick={() => setFilter("all")}>
            دیدن همه گفتگوها
          </button>
        </article>
      ) : (
        <div className="admin-card-list" role="list">
          {visible.map(({ member, last, waiting }) => {
            const name = [member.firstName, member.lastName].filter(Boolean).join(" ") || "کاربر";
            const car = activeCars(member)[0];
            return (
              <Link
                key={member.phone}
                className={`admin-card admin-card--thread${waiting ? " is-waiting" : ""}`}
                href={`/garage/support/${member.phone}`}
                role="listitem"
                onClick={() => {
                  window.scrollTo(0, 0);
                  document.documentElement.scrollTop = 0;
                  document.body.scrollTop = 0;
                }}
              >
                <span className="admin-card-avatar" aria-hidden="true">
                  {(member.firstName || "ک").slice(0, 1)}
                </span>
                <span className="admin-card-body">
                  <span className="admin-card-top">
                    <strong>{name}</strong>
                    <time dateTime={new Date(last.at).toISOString()}>{formatRelative(last.at)}</time>
                  </span>
                  <span className="admin-card-chips">
                    <span dir="ltr">{formatPhone(member.phone)}</span>
                    {car ? <span>{car.model}</span> : null}
                    <span className={member.plan === "paid" ? "is-paid" : ""}>
                      {member.plan === "paid" ? "ماهانه" : "رایگان"}
                    </span>
                    {waiting ? <span className="is-wait">منتظر پاسخ</span> : null}
                  </span>
                  <span className="admin-card-preview">
                    {last.role === "staff" ? "شما: " : ""}
                    {last.text}
                  </span>
                </span>
                <span className="admin-card-go" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
                  </svg>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
