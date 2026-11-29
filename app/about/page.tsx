import type { Metadata } from "next";
import { CarArt } from "@/components/car-art";
import { Marketing } from "@/components/chrome";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "درباره ما",
  description: `${site.name} کارگاهی است با دو میز: یار هوشمند و پشتیبانی انسان برای خودروی تو.`,
};

const values = [
  {
    title: "زبان روشن کارگاه",
    text: "به جای اصطلاح توخالی می‌گوییم روغن را کجا ببینی، لنت کی صدا می‌دهد، و کی باید کنار بکشی.",
  },
  {
    title: "آچار وقتی لازم است",
    text: "یار حدس اولیه است. نشتی، ترمز و چراغ قرمز را به میز انسان و تعمیرگاه می‌سپاریم.",
  },
  {
    title: "پرونده خود ماشین",
    text: "با ثبت مدل، عکس همان خودرو در گاراژه می‌نشیند. اگر برای مدلی عکس نداشته باشیم، نمای بدنه نشان داده می‌شود.",
  },
];

export default function AboutPage() {
  return (
    <Marketing>
      <section className="page-hero">
        <div className="wrap about-hero">
          <div>
            <p className="kicker">درباره {site.name}</p>
            <h1>آچار این‌جا هنوز دست انسان است</h1>
            <p className="lede">
              {site.name} برای لحظه‌ای است که ماشین یک نشانه می‌دهد و هنوز معلوم نیست جدی است یا نه. اول از یار یک جواب
              روشن می‌گیری. اگر کار از حد حرف گذشت، میز انسان همان پرونده را ادامه می‌دهد.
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
            <h2 style={{ fontSize: "1.3rem" }}>این نسخه چه چیزی را نشان می‌دهد؟</h2>
            <p>
              ظاهر محصول، ورود با شماره، سقف پرسش روزانه، و تفاوت طرح آزاد با طرح ماهانه. جواب یار هنوز از مدل واقعی
              نمی‌آید؛ حدود ده ثانیه چراغ تشخیص روشن می‌ماند و بعد یک پاسخ آزمایشی نوشته می‌شود.
            </p>
            <p className="quiet">
              عکس مدل‌ها از <a href="https://commons.wikimedia.org/">ویکی‌انبار</a> با پروانهٔ آزاد آمده است.
            </p>
          </article>
        </div>
      </section>
    </Marketing>
  );
}
