"use client";

import { useEffect, useState } from "react";
import { Marketing, Reveal } from "@/components/chrome";
import { Check } from "@/components/icons";
import { faNum } from "@/lib/format";
import { PRICE, site } from "@/lib/site";

const samples = [
  "چراغ روغن روشن شده؛ می‌تونم برونم یا باید وایسم؟",
  "وقتی ترمز می‌گیرم سوت می‌کشه؛ خطرناکه؟",
  "صبح‌ها ماشین سرد می‌لرزه؛ از چی می‌تونه باشه؟",
  "آمپر آب بالا می‌ره؛ فن کار می‌کنه؟",
];

export function Landing() {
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
            یک پیام به دستیار بده. اگر کار از حرف گذشت، مکانیک انسان همان پرونده را ادامه می‌دهد.
          </p>
        </div>
      </section>

      <section className="section landing-section" id="samples">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker">نمونه سؤال</p>
                <h2>همین‌ها را می‌پرسند</h2>
                <p className="section-lede">نشانه را بگو؛ جواب ساده می‌گیری. اگر جدی بود، پشتیبانی انسان ادامه می‌دهد.</p>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <ul className="sample-questions">
              {samples.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </Reveal>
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
                    <Check /> یک پرسش هوشمند در روز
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
                    <Check /> ده پرسش هوشمند روزانه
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
