"use client";

import Link from "next/link";
import { CarArt } from "@/components/car-art";
import { Spark, Wrench } from "@/components/icons";
import { dueLabel, faNum } from "@/lib/format";
import { activeCars, useGarage } from "@/lib/store";
import { PRICE, site } from "@/lib/site";

export function HomeDesk() {
  const { user, aiUsed, aiLimit } = useGarage();
  if (!user) return null;

  const cars = activeCars(user);
  const car = cars[0];
  const left = Math.max(0, aiLimit - aiUsed);
  const turn = aiLimit === 0 ? 0 : left / aiLimit;
  const fill = `${Math.min(100, turn * 100)}%`;
  const next =
    user.plan === "paid" ? [...user.reminders].sort((a, b) => a.date.localeCompare(b.date))[0] : null;

  return (
    <>
      <header className="desk-intro">
        <p className="kicker">
          سلام {user.firstName} · {site.name}
        </p>
        <h1>گاراژت باز است</h1>
        <p className="lede desk-lede">
          {car
            ? "سؤال فوری را از یار بپرس، یا برگه کار را برای میز انسان بنویس."
            : "اول خودرو را ثبت کن تا یار و میز انسان برایت روشن شوند."}
        </p>
      </header>

      {car ? (
        <article className="ticket bay-ticket">
          <div className="meta">
            <span>پرونده خودرو</span>
            <Link href="/garage/cars" className="meta-link">
              {cars.length > 1 ? `${faNum(cars.length)} خودرو` : "ویرایش"}
            </Link>
          </div>

          <Link href="/garage/cars" className="car-bay car-bay-link" aria-label={`مدیریت ${car.model}`}>
            <CarArt model={car.model} />
          </Link>

          <div className="ticket-row">
            <div className="ticket-copy">
              <h2>{car.model}</h2>
              <p className="quiet">{car.year ? `سال ${faNum(Number(car.year))}` : "سال هنوز ثبت نشده"}</p>
              <span className="pill">{user.plan === "paid" ? "طرح ماهانه" : "طرح آزاد"}</span>
            </div>
            <div className="dial-wrap" role="img" aria-label={`${faNum(left)} پرسش مانده از ${faNum(aiLimit)}`}>
              <div className="dial" style={{ ["--turn" as string]: String(turn) }} />
              <div className="dial-readout">
                <b>{faNum(left)}</b>
                <small>مانده</small>
              </div>
            </div>
          </div>

          <div className="quota-bar" aria-hidden="true">
            <i style={{ width: fill }} />
          </div>
        </article>
      ) : (
        <article className="panel empty-bay">
          <p className="kicker" style={{ margin: 0 }}>
            بدون خودرو
          </p>
          <h2>اول ماشین را بنشان</h2>
          <p>با ثبت مدل، عکس همان خودرو اینجا می‌نشیند و سقف پرسش روشن می‌شود.</p>
          <Link className="btn btn-brass" href="/garage/cars">
            افزودن خودرو
          </Link>
        </article>
      )}

      <div className="door-grid">
        <Link className="door" href="/garage/ai">
          <div className="door-head">
            <span className="door-ico" aria-hidden="true">
              <Spark />
            </span>
            <small>یار · هوشمند</small>
          </div>
          <div>
            <h2>یک سؤال از ماشین</h2>
            <p>تشخیص اولیه، حدود ده ثانیه.</p>
          </div>
          <span className="door-go">حرف زدن با یار</span>
        </Link>
        <Link className="door" href="/garage/human">
          <div className="door-head">
            <span className="door-ico" aria-hidden="true">
              <Wrench />
            </span>
            <small>میز انسان</small>
          </div>
          <div>
            <h2>برگه کار برای کارگاه</h2>
            <p>شرح را بنویس تا پشتیبانی انسان جواب بدهد.</p>
          </div>
          <span className="door-go">نوشتن برگه</span>
        </Link>
      </div>

      {user.plan === "paid" ? (
        <article className="panel remind-panel">
          <div className="meta">
            <span>یادآور نزدیک</span>
            <Link href="/garage/reminders" className="meta-link">
              همه
            </Link>
          </div>
          {next ? (
            <>
              <h2>{next.title}</h2>
              <p className="quiet">{dueLabel(next.date)}</p>
            </>
          ) : (
            <>
              <h2>هنوز یادآوری چیده نشده</h2>
              <p>روغن، بیمه و معاینه را خود گاراژه خبر می‌دهد.</p>
              <Link className="btn btn-brass" href="/garage/reminders">
                افزودن یادآور
              </Link>
            </>
          )}
        </article>
      ) : (
        <article className="panel band remind-panel">
          <p className="kicker" style={{ margin: 0 }}>
            طرح ماهانه
          </p>
          <h2>یادآور و ده پرسش روزانه</h2>
          <p>
            روغن، بیمه و معاینه را خود گاراژه خبر می‌دهد. هزینه {faNum(PRICE)} تومان در ماه است.
          </p>
          <Link className="btn btn-brass" href="/garage/plan">
            دیدن طرح
          </Link>
        </article>
      )}
    </>
  );
}
