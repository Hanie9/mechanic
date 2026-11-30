import type { Metadata } from "next";
import { CarArt } from "@/components/car-art";
import { Marketing } from "@/components/chrome";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "درباره ما",
  description: `${site.name} برای سؤال سریع از ماشین و پشتیبانی آدم واقعی.`,
};

const values = [
  {
    title: "زبان کارگاه، نه کتاب درسی",
    text: "نمی‌گیم کلی اصطلاح الکی. می‌گیم روغن رو کجا ببینی، لنت کی صدا می‌ده، و کی باید بکشی کنار.",
  },
  {
    title: "آچار وقتی واقعاً لازم شد",
    text: "اول جواب ساده برای سؤال فوری. نشتی، ترمز و چراغ قرمز رو می‌سپاریم به پشتیبان و تعمیرگاه.",
  },
  {
    title: "ماشین خودت",
    text: "مدل رو بزن، عکس همون ماشین تو گاراژه می‌شینه. اگه برای مدلی عکس نداشتیم، یه نمای بدنه نشون می‌دیم.",
  },
];

export default function AboutPage() {
  return (
    <Marketing>
      <section className="page-hero">
        <div className="wrap about-hero">
          <div>
            <p className="kicker">درباره {site.name}</p>
            <h1>آچار هنوز دست آدمه</h1>
            <p className="lede">
              {site.name} واسه اون لحظه‌ست که ماشین یه چیزی نشون می‌ده و هنوز معلوم نیست جدی‌ه یا نه. اول یه جواب
              روشن می‌گیری. اگه کار جدی بود، پشتیبان همون موضوع رو ادامه می‌ده.
            </p>
          </div>
          <div className="car-bay">
            <CarArt model="دنا" hero />
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap about-grid">
          {values.map((item) => (
            <article className="path" key={item.title}>
              <h2 style={{ fontSize: "1.25rem" }}>{item.title}</h2>
              <p>{item.text}</p>
            </article>
          ))}
          <article className="panel" style={{ gridColumn: "1 / -1" }}>
            <h2 style={{ fontSize: "1.3rem" }}>این نسخه چی نشون می‌ده؟</h2>
            <p>
              ظاهر محصول، ورود با شماره، تعداد سؤال روزانه، و فرق نسخه رایگان با ماهانه. جواب هنوز از مدل واقعی
              نمیاد؛ حدود ده ثانیه فکر می‌کنه و بعد یه پاسخ آزمایشی می‌نویسه.
            </p>
            <p className="quiet">
              عکس مدل‌ها از <a href="https://commons.wikimedia.org/">ویکی‌انبار</a> با پروانه آزاد اومده.
            </p>
          </article>
        </div>
      </section>
    </Marketing>
  );
}
