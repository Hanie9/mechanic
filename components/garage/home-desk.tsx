"use client";

import Link from "next/link";
import { CarArt } from "@/components/car-art";
import { Spark, Wrench } from "@/components/icons";
import { faDigits, faNum } from "@/lib/format";
import { activeCars, useGarage } from "@/lib/store";

export function HomeDesk() {
  const { user, aiUsed, aiLimit } = useGarage();
  if (!user) return null;

  const cars = activeCars(user);
  const car = cars[0];
  const left = Math.max(0, aiLimit - aiUsed);

  return (
    <div className="home-stage">
      <header className="desk-intro home-intro">
        <p className="kicker">سلام {user.firstName}</p>
        <h1>{car ? "ماشینت آماده‌ست" : "اول ماشینت را اضافه کن"}</h1>
        <p className="lede desk-lede">
          {car
            ? "از پایین برو سراغ سؤال یا پشتیبانی — هرکدام صفحه خودش را دارد."
            : "مدل ماشین را بنویس، بعد می‌تونی سؤال بپرسی."}
        </p>
      </header>

      {car ? (
        <>
          <div className="home-stats" aria-label="نمای کلی">
            <article className="home-stat">
              <strong>{faNum(left)}</strong>
              <small>سؤال باقی‌مانده امروز</small>
            </article>
            <article className="home-stat">
              <strong>{faNum(cars.length)}</strong>
              <small>ماشین ثبت‌شده</small>
            </article>
            <article className="home-stat home-stat-quiet">
              <strong>{car.year ? faDigits(car.year) : "—"}</strong>
              <small>سال ماشین فعال</small>
            </article>
          </div>

          <article className="home-car">
            <Link href="/garage/cars" className="home-car-media" aria-label={`ویرایش ${car.model}`}>
              <CarArt model={car.model} />
            </Link>
            <div className="home-car-copy">
              <div>
                <h2>{car.model}</h2>
                <p className="quiet">
                  {car.year ? `سال ${faDigits(car.year)}` : "سال ثبت نشده"}
                  {" · "}
                  {faNum(left)} سؤال امروز مانده
                </p>
              </div>
              <Link href="/garage/cars" className="meta-link">
                {cars.length > 1 ? `${faNum(cars.length)} ماشین` : "ویرایش"}
              </Link>
            </div>
          </article>

          <article className="home-spotlight" aria-label="پیشنهاد سریع">
            <p className="kicker">پیشنهاد امروز</p>
            <div>
              <strong>اول یک سؤال کوتاه بپرس، بعد اگر لازم بود پشتیبانی را باز کن.</strong>
              <small>این مسیر معمولاً سریع‌تر جواب می‌دهد و تاریخچه‌ات هم مرتب می‌ماند.</small>
            </div>
            <div className="home-spotlight-actions">
              <Link className="btn btn-brass" href="/garage/ai">
                شروع سؤال
              </Link>
              <Link className="btn btn-ghost" href="/garage/human">
                رفتن به پشتیبانی
              </Link>
            </div>
          </article>

          <div className="home-shortcuts" aria-label="میانبرها">
            <Link className="home-shortcut" href="/garage/ai">
              <span className="home-shortcut-ico" aria-hidden="true">
                <Spark size={18} />
              </span>
              <span>
                <strong>سؤال سریع</strong>
                <small>جواب فوری برای نشانه‌های ماشین</small>
              </span>
            </Link>
            <Link className="home-shortcut" href="/garage/human">
              <span className="home-shortcut-ico" aria-hidden="true">
                <Wrench size={18} />
              </span>
              <span>
                <strong>پشتیبانی انسان</strong>
                <small>اگر مشکل جدی بود، با کارگاه ادامه بده</small>
              </span>
            </Link>
            <Link className="home-shortcut home-shortcut-muted" href="/garage/plan">
              <span>
                <strong>ارتقا اشتراک</strong>
                <small>سؤال روزانه بیشتر و یادآورها</small>
              </span>
              <b aria-hidden="true">←</b>
            </Link>
          </div>
        </>
      ) : (
        <article className="panel empty-bay">
          <h2>هنوز ماشینی نداری</h2>
          <p>با ثبت مدل، می‌تونی سؤال بپرسی و جواب بگیری.</p>
          <Link className="btn btn-brass" href="/garage/cars">
            افزودن ماشین
          </Link>
        </article>
      )}
    </div>
  );
}
