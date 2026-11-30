"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { CarArt } from "@/components/car-art";
import { Brand, SiteDock } from "@/components/chrome";
import { ThemeToggle } from "@/components/theme-controls";
import { formatPhone, toEnDigits } from "@/lib/format";
import { site } from "@/lib/site";
import { activeCars, useGarage } from "@/lib/store";

const stepLabels = ["موبایل", "کد", "پرونده"] as const;
const stepMarks = ["۱", "۲", "۳"] as const;

function fieldFocused() {
  const node = document.activeElement;
  if (!(node instanceof HTMLElement)) return false;
  if (node.tagName === "TEXTAREA" || node.tagName === "INPUT") return true;
  return node.isContentEditable;
}

function Intake({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    let blurTimer = 0;
    let baseline = Math.max(window.innerHeight, window.visualViewport?.height ?? 0);

    const syncKeyboard = () => {
      const viewport = window.visualViewport;
      const focused = fieldFocused();
      const vvHeight = viewport?.height ?? window.innerHeight;
      const covered = Math.max(0, baseline - vvHeight - (viewport?.offsetTop ?? 0));
      const shrunk = window.innerHeight < baseline - 80;
      const openKeyboard = focused && (covered > 60 || shrunk || vvHeight < baseline * 0.82);
      root.classList.toggle("kb-open", openKeyboard);
      if (!focused) baseline = Math.max(window.innerHeight, vvHeight);
    };

    const onFocusIn = () => {
      window.clearTimeout(blurTimer);
      if (fieldFocused()) root.classList.add("kb-open");
      syncKeyboard();
    };

    const onFocusOut = () => {
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        if (!fieldFocused()) root.classList.remove("kb-open");
        syncKeyboard();
      }, 160);
    };

    syncKeyboard();
    window.visualViewport?.addEventListener("resize", syncKeyboard);
    window.visualViewport?.addEventListener("scroll", syncKeyboard);
    window.addEventListener("resize", syncKeyboard);
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusOut);

    return () => {
      window.clearTimeout(blurTimer);
      window.visualViewport?.removeEventListener("resize", syncKeyboard);
      window.visualViewport?.removeEventListener("scroll", syncKeyboard);
      window.removeEventListener("resize", syncKeyboard);
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusOut);
      root.classList.remove("kb-open");
    };
  }, []);

  return (
    <div className="intake">
      <a className="skip" href="#content">
        پرش به محتوا
      </a>
      <header className="intake-bar">
        <Brand />
        <div className="intake-bar-actions">
          <ThemeToggle />
        </div>
      </header>
      <main id="content" className="intake-stage">
        <div className="intake-grid">{children}</div>
      </main>
      <SiteDock />
    </div>
  );
}

export function AuthFlow() {
  const router = useRouter();
  const { ready, user, otp, requestOtp, verifyOtp, completeProfile, logout } = useGarage();
  const [override, setOverride] = useState<"phone" | "code" | "profile" | null>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const step = override ?? (ready && otp && !user ? "code" : "phone");

  if (!ready) {
    return (
      <Intake>
        <div className="loader intake-loader">در حال باز کردن در گاراژه…</div>
      </Intake>
    );
  }

  if (user) {
    const car = activeCars(user)[0];
    const plan = user.plan === "paid" ? "ماهانه" : "رایگان";
    return (
      <Intake>
        <div className="intake-copy">
          <p className="kicker">سلام {user.firstName}</p>
          <h1>{car ? "ماشینت آماده‌ست" : "خوش آمدی"}</h1>
          <p className="quiet">
            {car
              ? `${car.model} ثبت شده. برو سؤال بپرس — جواب ساده و سریع می‌گیری.`
              : "اول مدل ماشینت را بنویس، بعد می‌تونی سؤال بپرسی."}
          </p>
          <div className="intake-actions">
            <Link className="btn btn-brass" href={car ? "/garage/ai" : "/garage/cars"}>
              {car ? "سؤال بپرس" : "افزودن ماشین"}
            </Link>
            <button className="text-action" type="button" onClick={logout}>
              خروج
            </button>
          </div>
        </div>
        <aside className="lift" aria-label="جک خودرو">
          <div className="lift-glow" aria-hidden="true" />
          <div className="lift-tag">جک ۰۱</div>
          <div className="lift-car">
            <CarArt model={car?.model ?? ""} hero />
          </div>
          <div className="lift-foot">
            <strong>{car?.model ?? "جای خالی"}</strong>
            <span>{plan}</span>
          </div>
        </aside>
      </Intake>
    );
  }

  function submitPhone(event: FormEvent) {
    event.preventDefault();
    const next = toEnDigits(phone).replace(/\D/g, "");
    if (!/^09\d{9}$/.test(next)) {
      setError("شماره را با ۰۹ و ۱۱ رقم وارد کن.");
      return;
    }
    setPhone(next);
    requestOtp(next);
    setCode("");
    setError("");
    setOverride("code");
  }

  function submitCode(event: FormEvent) {
    event.preventDefault();
    const next = toEnDigits(code).replace(/\D/g, "");
    const result = verifyOtp(next);
    if (result === "invalid") {
      setError("کد درست نیست. همان عددی را بزن که در پیامک آزمایشی آمده.");
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      return;
    }
    setError("");
    if (result === "login") {
      router.push("/garage");
      return;
    }
    setOverride("profile");
  }

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const model = String(data.get("model") ?? "").trim();
    if (firstName.length < 2 || lastName.length < 2 || model.length < 2) {
      setError("نام، نام خانوادگی و مدل خودرو را کامل بنویس.");
      return;
    }
    const ok = completeProfile({ firstName, lastName, model });
    if (!ok) {
      setError("کد منقضی شده. دوباره از شماره شروع کن.");
      setOverride("phone");
      return;
    }
    router.push("/garage");
  }

  const active = step === "phone" ? 1 : step === "code" ? 2 : 3;

  return (
    <Intake>
      <div className="intake-copy">
        <p className="kicker">پذیرش {site.name}</p>
        <h1>در را با شماره باز کن</h1>
        <p className="quiet">سه قدم کوتاه: موبایل، کد، و مدل ماشین. اگر قبلاً آمده باشی همان‌جا وارد می‌شوی.</p>
        <ul className="intake-points" aria-hidden="true">
          <li>بدون فرم طولانی</li>
          <li>یک پرسش رایگان هر روز</li>
          <li>دستیار برای سؤال فوری</li>
        </ul>
      </div>

      <div className={`auth-card job-card${shake ? " shake" : ""}`}>
        <div className="job-strip">
          <span>برگه پذیرش</span>
          <b>قدم {stepMarks[active - 1]} از ۳</b>
        </div>
        <ol className="steps-track" aria-label="مراحل ورود">
          {stepLabels.map((label, index) => {
            const n = index + 1;
            const state = n < active ? "done" : n === active ? "on" : undefined;
            return (
              <li key={label} className={state}>
                <span>{stepMarks[index]}</span>
                <b>{label}</b>
              </li>
            );
          })}
        </ol>

        {step === "phone" ? (
          <form onSubmit={submitPhone} className="auth-form">
            <div>
              <h2>شماره موبایل</h2>
              <p className="quiet">فقط ۱۱ رقم با ۰۹. اگر قبلاً آمده باشی مستقیم وارد می‌شوی.</p>
            </div>
            <label className="field">
              <span>موبایل</span>
              <input
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="09123456789"
                value={phone}
                onChange={(event) => setPhone(toEnDigits(event.target.value))}
              />
            </label>
            {error ? (
              <p className="alert" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn btn-brass auth-btn" type="submit">
              دریافت کد
            </button>
          </form>
        ) : null}

        {step === "code" && otp ? (
          <form onSubmit={submitCode} className="auth-form">
            <div>
              <h2>کد پنج‌رقمی</h2>
              <p className="quiet">برای {formatPhone(otp.phone)}</p>
            </div>
            <div className="sms">
              <div>کد ورود به {site.name}</div>
              <strong>{otp.code}</strong>
              <div className="quiet">در نسخه واقعی این عدد فقط روی گوشی می‌آید.</div>
            </div>
            <label className="field">
              <span>کد</span>
              <input
                className="otp"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={5}
                value={code}
                onChange={(event) => setCode(toEnDigits(event.target.value).replace(/\D/g, "").slice(0, 5))}
              />
            </label>
            {error ? (
              <p className="alert" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn btn-brass auth-btn" type="submit">
              تأیید کد
            </button>
            <button
              className="text-action"
              type="button"
              onClick={() => {
                setOverride("phone");
                setError("");
              }}
            >
              اصلاح شماره
            </button>
          </form>
        ) : null}

        {step === "profile" ? (
          <form onSubmit={submitProfile} className="auth-form">
            <div>
              <h2>نام و مدل ماشین</h2>
              <p className="quiet">این شماره تازه است. در نسخه رایگان فقط یک ماشین ثبت می‌شود.</p>
            </div>
            <label className="field">
              <span>نام</span>
              <input name="firstName" autoComplete="given-name" required />
            </label>
            <label className="field">
              <span>نام خانوادگی</span>
              <input name="lastName" autoComplete="family-name" required />
            </label>
            <label className="field">
              <span>مدل خودرو</span>
              <input name="model" placeholder="مثلاً پژو ۲۰۶" required autoComplete="off" />
            </label>
            {error ? (
              <p className="alert" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn btn-brass auth-btn" type="submit">
              ورود به گاراژه
            </button>
          </form>
        ) : null}
      </div>
    </Intake>
  );
}
