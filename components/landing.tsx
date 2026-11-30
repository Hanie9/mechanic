"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Marketing, Reveal } from "@/components/chrome";
import { Check, Spark, Wrench } from "@/components/icons";
import { faNum } from "@/lib/format";
import { PRICE, site } from "@/lib/site";
import { useGarage } from "@/lib/store";

const trust = [
  { n: "۱", t: "یک پرسش رایگان هر روز" },
  { n: "۲", t: "پاسخ در حدود ده ثانیه" },
  { n: "۳", t: "اگر جدی بود، میز انسان" },
];

const flow = [
  {
    no: "۱",
    title: "نشانه را بگو",
    text: "چراغ، صدا، لرزش یا بو — همان چیزی که ماشین الان نشان می‌دهد.",
  },
  {
    no: "۲",
    title: "یار حدس اولیه می‌دهد",
    text: "جواب روشن و قابل‌اجرا؛ بدون اصطلاح توخالی و بدون ترس اضافه.",
  },
  {
    no: "۳",
    title: "اگر لازم شد، آچار",
    text: "برگه کار برای پشتیبانی انسان باز می‌شود تا کار به تعمیرگاه برسد.",
  },
];

const symptoms = [
  { title: "چراغ روغن", hint: "ایست، سطح، نشتی" },
  { title: "سوت ترمز", hint: "لنت و دیسک" },
  { title: "استارت ضعیف", hint: "باتری و دینام" },
  { title: "لرزش سرد", hint: "احتراق و شمع" },
  { title: "آمپر بالا", hint: "رادیاتور و فن" },
  { title: "صدای تسمه", hint: "هرزگرد و سفتی" },
];

export function Landing() {
  const { user } = useGarage();
  const enterHref = user ? "/garage" : "/auth";
  const [gauge, setGauge] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!gauge) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const height = document.documentElement.scrollHeight - window.innerHeight;
        const progress = height > 0 ? window.scrollY / height : 0;
        gauge.style.setProperty("--progress", progress.toFixed(4));
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [gauge]);

  return (
    <Marketing>
      <div className="gauge" ref={setGauge} />

      <section className="hero-bleed" aria-label="معرفی گاراژه">
        <div className="hero-bleed-media" aria-hidden="true">
          <img src="/art/hero-workshop.jpg" alt="" />
          <span className="hero-bleed-shade" />
        </div>
        <div className="hero-bleed-copy">
          <p className="brand-hero">
            <span>{site.name}</span>
          </p>
          <h1>
            نشانه ماشینت را بفهم
            <br />
            قبل از کنار جاده
          </h1>
          <p className="lede">
            یک پیام به یار بده. اگر کار از حرف گذشت، مکانیک انسان همان پرونده را ادامه می‌دهد.
          </p>
        </div>
      </section>

      <section className="section landing-trust" aria-label="اعتماد">
        <div className="wrap">
          <div className="trust-strip" role="list">
            {trust.map((item) => (
              <div className="trust-item" key={item.n} role="listitem">
                <b>{item.n}</b>
                <span>{item.t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section landing-section" id="how">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">مسیر ساده</p>
                <h2>از نشانه تا اقدام، سه قدم</h2>
              </div>
            </div>
          </Reveal>
          <div className="flow-grid">
            {flow.map((step, i) => (
              <Reveal key={step.no} delay={i * 70}>
                <article className="flow-step">
                  <span className="step-no">{step.no}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section landing-section flat-bg-section" id="symptoms">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">چیزهایی که می‌پرسی</p>
                <h2>همین نشانه‌ها را هر روز می‌شنویم</h2>
              </div>
            </div>
          </Reveal>
          <div className="symptom-grid">
            {symptoms.map((item, i) => (
              <Reveal key={item.title} delay={i * 40}>
                <article className="symptom">
                  <b>{item.title}</b>
                  <span>{item.hint}</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section landing-section" id="paths">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">دو میز</p>
                <h2>
                  یار برای سؤال فوری، <span className="grad">انسان برای آچار</span>
                </h2>
              </div>
            </div>
          </Reveal>
          <div className="desk-shop">
            <Reveal>
              <article className="shop-card">
                <div className="shop-card-top">
                  <span className="door-ico" aria-hidden="true">
                    <Spark />
                  </span>
                  <span className="pill">یار · هوشمند</span>
                </div>
                <h3>سؤال همان لحظه</h3>
                <p>
                  چراغ روغن، سوت ترمز، لرزش سرد — یار حدود ده ثانیه فکر می‌کند و یک حدس اولیه روشن می‌دهد.
                </p>
                <div className="shop-card-actions">
                  <Link className="btn btn-brass" href={enterHref}>
                    حرف زدن با یار
                  </Link>
                </div>
              </article>
            </Reveal>
            <Reveal delay={80}>
              <article className="shop-card">
                <div className="shop-card-top">
                  <span className="door-ico" aria-hidden="true">
                    <Wrench />
                  </span>
                  <span className="pill">میز انسان</span>
                </div>
                <h3>برگه کار تعمیرگاه</h3>
                <p>وقتی نیاز به بازدید، قطعه یا آچار داری، شرح را مثل برگه کارگاه بنویس تا پشتیبانی انسان ادامه دهد.</p>
                <div className="shop-card-actions">
                  <Link className="btn btn-ghost" href={enterHref}>
                    نوشتن برگه
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section landing-section flat-bg-section" id="plans">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">تعرفه شفاف</p>
                <h2>از رایگان شروع کن، وقتی لازم شد ارتقا بده</h2>
              </div>
            </div>
          </Reveal>
          <div className="plan-grid">
            <Reveal>
              <article className="plan">
                <h3>آزاد</h3>
                <div className="price">
                  ۰ <span>تومان</span>
                </div>
                <ul className="list">
                  <li>
                    <Check /> یک خودرو
                  </li>
                  <li>
                    <Check /> یک پرسش از یار در روز
                  </li>
                  <li>
                    <Check /> میز پشتیبانی انسان
                  </li>
                </ul>
              </article>
            </Reveal>
            <Reveal delay={90}>
              <article className="plan featured">
                <span className="pill">پیشنهاد گاراژه</span>
                <h3 style={{ marginTop: "0.8rem" }}>ماهانه</h3>
                <div className="price">
                  {faNum(PRICE)} <span>تومان در ماه</span>
                </div>
                <ul className="list">
                  <li>
                    <Check /> تا {faNum(8)} خودرو
                  </li>
                  <li>
                    <Check /> ده پرسش روزانه از یار
                  </li>
                  <li>
                    <Check /> یادآور روغن، بیمه و معاینه
                  </li>
                  <li>
                    <Check /> میز پشتیبانی انسان
                  </li>
                </ul>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

    </Marketing>
  );
}
