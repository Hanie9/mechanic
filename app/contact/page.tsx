import type { Metadata } from "next";
import { Marketing } from "@/components/chrome";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "تماس",
  description: `آدرس کارگاه ${site.name}، ساعت کاری و فرم پیام.`,
};

export default function ContactPage() {
  return (
    <Marketing>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">تماس</p>
          <h1>کارگاه اینجاست</h1>
          <p className="lede">
            برای نوبت حضوری یا سؤال راجع به طرح‌ها پیام بذار. جواب دستیار تو خود گاراژه‌ست، نه این فرم.
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap contact-grid">
          <aside className="panel" style={{ display: "grid", gap: "1rem", alignContent: "start" }}>
            <div>
              <h2 style={{ fontSize: "1.05rem" }}>آدرس</h2>
              <p className="quiet">{site.address}</p>
            </div>
            <div>
              <h2 style={{ fontSize: "1.05rem" }}>ساعت</h2>
              <p className="quiet">{site.hours}</p>
            </div>
            <div>
              <h2 style={{ fontSize: "1.05rem" }}>تلفن و ایمیل</h2>
              <p className="quiet">
                <a href={`tel:${site.phone}`}>{site.phoneLabel}</a>
                <br />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </div>
          </aside>
          <ContactForm />
        </div>
      </section>
    </Marketing>
  );
}
