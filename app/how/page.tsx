import type { Metadata } from "next";
import Link from "next/link";
import { Marketing } from "@/components/chrome";
import { Spark, Wrench } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "چطور کار می‌کند",
  description: `مسیر استفاده از ${site.name} از نشانه تا اقدام.`,
};

const flow = [
  {
    no: "۱",
    title: "نشانه را بگو",
    text: "چراغ، صدا، لرزش یا بو — همان چیزی که ماشین الان نشان می‌دهد.",
  },
  {
    no: "۲",
    title: "دستیار حدس اولیه می‌دهد",
    text: "جواب روشن و قابل‌اجرا؛ بدون اصطلاح توخالی و بدون ترس اضافه.",
  },
  {
    no: "۳",
    title: "اگر لازم شد، آچار",
    text: "به پشتیبان پیام می‌دهی تا کار به تعمیرگاه برسد.",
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

export default function HowPage() {
  return (
    <Marketing>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">راهنما</p>
          <h1>چطور {site.name} کار می‌کند؟</h1>
          <p className="lede">این صفحه فقط مسیر کار را نشان می‌دهد تا صفحه اصلی شلوغ نباشد.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="flow-grid">
            {flow.map((step) => (
              <article className="flow-step" key={step.no}>
                <span className="step-no">{step.no}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">نمونه نشانه‌ها</p>
              <h2>رایج‌ترین چیزهایی که می‌پرسی</h2>
            </div>
          </div>
          <div className="symptom-grid">
            {symptoms.map((item) => (
              <article className="symptom" key={item.title}>
                <b>{item.title}</b>
                <span>{item.hint}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="desk-shop">
            <article className="shop-card">
              <div className="shop-card-top">
                <span className="door-ico" aria-hidden="true">
                  <Spark />
                </span>
                <span className="pill">سؤال سریع</span>
              </div>
              <h3>پرسش از دستیار</h3>
              <p>پاسخ فوری برای وقتی که می‌خواهی بدانی ادامه رانندگی امن است یا نه.</p>
            </article>
            <article className="shop-card">
              <div className="shop-card-top">
                <span className="door-ico" aria-hidden="true">
                  <Wrench />
                </span>
                <span className="pill">پشتیبانی</span>
              </div>
              <h3>پیام به کارگاه</h3>
              <p>وقتی مشکل جدی بود، مستقیم با پشتیبان انسانی ادامه می‌دهی.</p>
            </article>
          </div>
          <div className="hero-actions" style={{ marginTop: "1rem" }}>
            <Link className="btn btn-brass" href="/auth">
              شروع رایگان
            </Link>
          </div>
        </div>
      </section>
    </Marketing>
  );
}
