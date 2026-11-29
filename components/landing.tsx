"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Marketing, Reveal } from "@/components/chrome";
import { Check, Drop, Spark, Wrench } from "@/components/icons";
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
  const enterLabel = user ? "ورود به گاراژه" : "شروع رایگان";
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
          <div className="hero-actions">
            <Link className="btn btn-brass" href={enterHref}>
              {enterLabel}
            </Link>
            <a className="btn btn-ghost" href="#how">
              چطور کار می‌کند؟
            </a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: "1.6rem", paddingBottom: "0.5rem" }} aria-label="اعتماد">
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

      <section className="section" id="how">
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

      <section className="section flat-bg-section" id="symptoms" style={{ paddingTop: 0 }}>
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

      <section className="section flat-bg-section" id="paths" style={{ paddingTop: 0 }}>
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

          <Reveal delay={100}>
            <article className="console" style={{ marginTop: "1rem" }}>
              <div className="console-top">
                <b>
                  {site.assistant} · نمونه گفتگو
                </b>
                <span className="dots-live" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="console-body">
                <div className="bubble user">چراغ روغن روشن شده. حرکت کنم؟</div>
                <div className="typing" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="bubble bot">
                  کنار بزن. سطح را روی زمین صاف ببین. اگر زیر خط مین است یا نشتی داری، رانندگی را ادامه نده و میز انسان را خبر کن.
                </div>
                <div className="note-live">نمونه نمایشی — مدل واقعی هنوز وصل نیست</div>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="section" id="plans" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">تعرفه شفاف</p>
                <h2>از رایگان شروع کن، وقتی لازم شد ارتقا بده</h2>
              </div>
            </div>
          </Reveal>
          <div className="plan-grid" style={{ marginTop: "0.4rem" }}>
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

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="cta-band">
              <div>
                <p className="kicker" style={{ margin: 0 }}>
                  آماده؟
                </p>
                <h2 style={{ marginTop: "0.45rem" }}>گاراژه را با شماره موبایل باز کن</h2>
                <p>بدون فرم طولانی. یک کد، یک پرونده خودرو، بعد حرف زدن با یار.</p>
              </div>
              <div className="hero-actions">
                <Link className="btn btn-brass" href={enterHref}>
                  {enterLabel}
                </Link>
                <Link className="btn btn-ghost" href="/contact">
                  تماس با کارگاه
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" id="download" style={{ paddingTop: 0 }}>
        <div className="wrap band download-grid" style={{ alignItems: "center" }}>
          <Reveal>
            <div className="phone">
              <div className="phone-screen">
                <div className="notch" />
                <div className="meta">
                  <span>{site.name}</span>
                  <span>یار آنلاین</span>
                </div>
                <div className="bubble user">از موتور صدای سوت می‌آید.</div>
                <div className="bubble bot">سوت تیز معمولاً تسمه است. ببین با گاز بیشتر می‌شود یا نه؛ اگر بو هم آمد همان روز نشان مکانیک بده.</div>
                <div className="chip" style={{ alignSelf: "flex-start" }}>
                  <Drop size={14} /> یار در حال خواندن نشانه
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <p className="kicker">همراه همیشگی</p>
            <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", maxWidth: "12ch" }}>
              ماشینت را <span className="grad">تنها نگذار</span>
            </h2>
            <p className="lede">
              اپ فروشگاهی به‌زودی می‌آید. تا آن روز، نسخه وب گاراژه از همین سایت و دکمه ورود باز می‌شود.
            </p>
            <div className="store-row" style={{ marginTop: "1.2rem" }}>
              <div className="store" aria-disabled="true">
                <small>به‌زودی</small>
                <b>بازار</b>
              </div>
              <div className="store" aria-disabled="true">
                <small>به‌زودی</small>
                <b>مایکت</b>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Marketing>
  );
}
