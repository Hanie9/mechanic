"use client";

import Link from "next/link";
import { Spark, Wrench } from "@/components/icons";
import { AdminInboxDesk } from "@/components/garage/admin-inbox-desk";
import { useGarage } from "@/lib/store";

export function SupportDesk() {
  const { isAdmin } = useGarage();
  if (isAdmin) return <AdminInboxDesk />;

  return (
    <div className="support-stage">
      <header className="desk-intro">
        <p className="kicker">پشتیبانی</p>
        <h1>چطور کمک می‌خوای؟</h1>
        <p className="lede desk-lede">یکی رو بزن؛ از همین‌جا شروع می‌شه.</p>
      </header>

      <div className="support-pick" role="list">
        <Link className="support-choice support-choice--ai" href="/garage/ai" role="listitem">
          <span className="support-choice-tag">سریع</span>
          <span className="support-choice-ico" aria-hidden="true">
            <Spark size={24} />
          </span>
          <span className="support-choice-copy">
            <strong>دستیار هوشمند</strong>
            <small>سؤال فوری؛ جواب ساده تو چند ثانیه</small>
          </span>
          <span className="support-choice-cta">
            شروع چت
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
            </svg>
          </span>
        </Link>

        <Link className="support-choice support-choice--human" href="/garage/human" role="listitem">
          <span className="support-choice-tag">کارگاهی</span>
          <span className="support-choice-ico" aria-hidden="true">
            <Wrench size={24} />
          </span>
          <span className="support-choice-copy">
            <strong>آدم واقعی</strong>
            <small>یکی از کارگاه می‌خونه و جواب می‌ده</small>
          </span>
          <span className="support-choice-cta">
            پیام بفرست
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
            </svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
