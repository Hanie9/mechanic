import Link from "next/link";
import { Marketing } from "@/components/chrome";
import { site } from "@/lib/site";

export default function NotFound() {
  return (
    <Marketing>
      <section className="section">
        <div className="wrap">
          <p className="kicker">راه اشتباه</p>
          <h1 className="display">این مسیر در {site.name} نیست</h1>
          <p className="lede">صفحه پیدا نشد. از ورودی اصلی دوباره شروع کن.</p>
          <Link className="btn btn-brass" href="/" style={{ marginTop: "1.2rem" }}>
            برگشت به ورودی
          </Link>
        </div>
      </section>
    </Marketing>
  );
}
