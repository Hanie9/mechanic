import type { Metadata } from "next";
import Link from "next/link";
import { Marketing } from "@/components/chrome";
import { Check } from "@/components/icons";
import { faNum } from "@/lib/format";
import { PRICE, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "قیمت‌ها",
  description: `جزئیات نسخه رایگان و ماهانه ${site.name}.`,
};

export default function PricingPage() {
  return (
    <Marketing>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">قیمت ساده</p>
          <h1>از رایگان شروع کن، وقتی لازم شد ارتقا بده</h1>
          <p className="lede">این بخش جدا شد تا صفحه اصلی کوتاه و متمرکز بماند.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="plan-grid" style={{ marginTop: "0.4rem" }}>
            <article className="plan">
              <h3>رایگان</h3>
              <div className="price">
                ۰ <span>تومان</span>
              </div>
              <ul className="list">
                <li>
                  <Check /> یک ماشین
                </li>
                <li>
                  <Check /> یک سؤال در روز
                </li>
                <li>
                  <Check /> پیام به پشتیبان
                </li>
              </ul>
            </article>
            <article className="plan featured">
              <span className="pill">پیشنهاد گاراژه</span>
              <h3 style={{ marginTop: "0.8rem" }}>ماهانه</h3>
              <div className="price">
                {faNum(PRICE)} <span>تومان در ماه</span>
              </div>
              <ul className="list">
                <li>
                  <Check /> تا {faNum(8)} ماشین
                </li>
                <li>
                  <Check /> ده سؤال در روز
                </li>
                <li>
                  <Check /> یادآور روغن، بیمه و معاینه
                </li>
                <li>
                  <Check /> پیام به پشتیبان
                </li>
              </ul>
            </article>
          </div>

          <div className="hero-actions" style={{ marginTop: "1rem" }}>
            <Link className="btn btn-brass" href="/auth">
              شروع رایگان
            </Link>
            <Link className="btn btn-ghost" href="/contact">
              تماس با کارگاه
            </Link>
          </div>
        </div>
      </section>
    </Marketing>
  );
}
