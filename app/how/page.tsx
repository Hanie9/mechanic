import type { Metadata } from "next";
import Link from "next/link";
import { Marketing } from "@/components/chrome";
import { Spark, Wrench } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "چطور کار می‌کنه",
  description: `مسیر کار با ${site.name} از نشانه تا اقدام.`,
};

const flow = [
  {
    no: "۱",
    title: "بگو ماشین چی نشون می‌ده",
    text: "چراغ، صدا، لرزش یا بو — همون چیزی که الان ماشین نشون می‌ده.",
  },
  {
    no: "۲",
    title: "دستیار یه حدس اولیه می‌ده",
    text: "جواب روشن و قابل‌اجرا؛ بدون اصطلاح الکی و بدون ترساندن الکی.",
  },
  {
    no: "۳",
    title: "اگه لازم شد، آچار",
    text: "به پشتیبان پیام می‌دی تا کار برسه به تعمیرگاه.",
  },
];

const symptoms = [
  { title: "چراغ روغن", hint: "وایسا، سطح، نشتی" },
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
          <h1>{site.name} چطور کار می‌کنه؟</h1>
          <p className="lede">این صفحه فقط مسیر کار رو نشون می‌ده تا صفحه اصلی شلوغ نشه.</p>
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
              <h2>اینا رو بیشتر از همه می‌پرسن</h2>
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
              <h3>سؤال از دستیار</h3>
              <p>جواب فوری برای وقتی که می‌خوای بدونی رانندگی امنه یا نه.</p>
            </article>
            <article className="shop-card">
              <div className="shop-card-top">
                <span className="door-ico" aria-hidden="true">
                  <Wrench />
                </span>
                <span className="pill">پشتیبانی</span>
              </div>
              <h3>پیام به کارگاه</h3>
              <p>اگه مشکل جدی بود، مستقیم با پشتیبان آدم واقعی ادامه می‌دی.</p>
            </article>
          </div>
          <div className="hero-actions" style={{ marginTop: "1rem" }}>
            <Link className="btn btn-brass" href="/auth">
              رایگان شروع کن
            </Link>
          </div>
        </div>
      </section>
    </Marketing>
  );
}
