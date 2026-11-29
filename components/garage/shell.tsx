"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useState } from "react";
import { Brand, useScrollLock } from "@/components/chrome";
import { Bell, CloseIcon, Gear, Mark, MenuIcon } from "@/components/icons";
import { ThemeMenu, ThemeToggle } from "@/components/theme-controls";
import { daysUntil, dueLabel, faNum } from "@/lib/format";
import { useGarage } from "@/lib/store";

const mainLinks = [
  { href: "/garage", label: "خانه", hint: "پرونده و میانبرها", no: "۰۱" },
  { href: "/garage/ai", label: "یار", hint: "سؤال همان لحظه", no: "۰۲" },
  { href: "/garage/human", label: "میز انسان", hint: "برگه کار کارگاه", no: "۰۳" },
  { href: "/garage/cars", label: "خودروها", hint: "مدل و سال", no: "۰۴" },
];

const moreLinks = [
  { href: "/garage/reminders", label: "یادآورها", hint: "روغن و بیمه", no: "۰۵" },
  { href: "/garage/plan", label: "تعرفه", hint: "آزاد یا ماهانه", no: "۰۶" },
];

const CLOSED_KEY = "garageh.closed";

function ClosedBay() {
  const [farewell, setFarewell] = useState(false);

  useLayoutEffect(() => {
    if (sessionStorage.getItem(CLOSED_KEY) === "1") setFarewell(true);
    const id = window.setTimeout(() => sessionStorage.removeItem(CLOSED_KEY), 400);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="closed-bay">
      <header className="closed-bar">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="closed-stage">
        <div className="closed-card">
          <div className="shutter" aria-hidden="true">
            <i />
          </div>
          <p className="kicker">{farewell ? "چراغ خاموش شد" : "گاراژه"}</p>
          <h1>{farewell ? "در گاراژه بسته شد" : "در گاراژه بسته است"}</h1>
          <p className="quiet">
            {farewell
              ? "پرونده روی همین دستگاه مانده. هر وقت خواستی، با همان شماره دوباره داخل بیا."
              : "برای باز کردن در، شماره موبایل کافی است. اگر پرونده داشته باشی همان‌جا می‌آیی داخل."}
          </p>
          <div className="closed-actions">
            <Link className="btn btn-brass" href="/auth">
              {farewell ? "باز کردن دوباره" : "ورود با موبایل"}
            </Link>
            <Link className="text-action" href="/">
              برگشت به سایت
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function isCurrent(pathname: string, href: string) {
  if (href === "/garage") return pathname === href;
  return pathname.startsWith(href);
}

export function GarageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, logout } = useGarage();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setBellOpen(false);
  }, [pathname]);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 980px)");
    const onChange = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  useScrollLock(open);

  useEffect(() => {
    if (!open && !bellOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setBellOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, bellOpen]);

  if (!ready) {
    return (
      <div className="loader">
        <Gear />
        <div>روشن کردن چراغ گاراژه…</div>
      </div>
    );
  }

  if (!user) {
    return <ClosedBay />;
  }

  const soon = user.plan === "paid"
    ? user.reminders.filter((item) => daysUntil(item.date) <= 14)
    : [];
  const close = () => setOpen(false);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="header-start">
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            onClick={() => {
              setBellOpen(false);
              setOpen((value) => !value);
            }}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
          <Link href="/garage" className="brand" aria-label="خانه گاراژه">
            <span style={{ color: "var(--brass)" }}>
              <Mark size={32} />
            </span>
            <span>
              <strong>{user.firstName}</strong>
              <small>{user.plan === "paid" ? "طرح ماهانه" : "طرح آزاد"}</small>
            </span>
          </Link>
        </div>
        <nav className="desk-nav" aria-label="منوی گاراژ">
          {[...mainLinks, ...moreLinks].map((link) => (
            <Link
              key={link.href}
              className="desk-link"
              href={link.href}
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <Link className="desk-link" href="/">
            سایت
          </Link>
          <button
            className="desk-link desk-out"
            type="button"
            onClick={() => {
              sessionStorage.setItem(CLOSED_KEY, "1");
              logout();
              router.replace("/garage");
            }}
          >
            خروج
          </button>
        </nav>
        <div className="header-actions">
          <div className="bell-wrap">
            <button
              className={`icon-btn${soon.length ? " has-ping" : ""}`}
              type="button"
              aria-expanded={bellOpen}
              aria-label={soon.length ? `اعلان‌ها، ${faNum(soon.length)} مورد نزدیک` : "اعلان‌ها"}
              onClick={() => {
                setOpen(false);
                setBellOpen((value) => !value);
              }}
            >
              <Bell />
            </button>
            {bellOpen ? (
              <div className="bell-panel">
                <strong>خبرهای نزدیک</strong>
                {user.plan !== "paid" ? (
                  <p className="quiet">یادآور در طرح ماهانه روشن می‌شود.</p>
                ) : soon.length === 0 ? (
                  <p className="quiet">برای دو هفته آینده خبری نیست.</p>
                ) : (
                  soon.map((item) => (
                    <Link key={item.id} className="menu-row" href="/garage/reminders" onClick={() => setBellOpen(false)}>
                      <span>
                        <b>{item.title}</b>
                        <div className="quiet">{dueLabel(item.date)}</div>
                      </span>
                    </Link>
                  ))
                )}
              </div>
            ) : null}
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="garage-frame">
        <div className="garage-main">{children}</div>
      </div>

      {open ? (
        <>
          <button className="menu-scrim" type="button" aria-label="بستن منو" onClick={close} />
          <nav id={menuId} className="menu-drawer bay-drawer" aria-label="منوی گاراژ">
            <div className="menu-drawer-head">
              <div>
                <p className="kicker" style={{ margin: 0 }}>گاراژه من</p>
                <strong>{user.firstName}</strong>
              </div>
              <span className="menu-bay-tag">{user.plan === "paid" ? "ماهانه" : "آزاد"}</span>
            </div>
            <div className="menu-drawer-list">
              {[...mainLinks, ...moreLinks].map((link) => (
                <Link
                  key={link.href}
                  className="menu-tile"
                  href={link.href}
                  onClick={close}
                  aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                >
                  <span className="menu-tile-no">{link.no}</span>
                  <span className="menu-tile-copy">
                    <b>{link.label}</b>
                    <small>{link.hint}</small>
                  </span>
                </Link>
              ))}
            </div>
            <div className="menu-drawer-foot">
              <p className="menu-quota">سقف پرسش امروز: {faNum(user.plan === "paid" ? 10 : 1)}</p>
              <div className="menu-foot-links">
                <Link href="/" onClick={close}>
                  بازگشت به سایت
                </Link>
                <button
                  type="button"
                  className="out"
                  onClick={() => {
                    close();
                    sessionStorage.setItem(CLOSED_KEY, "1");
                    logout();
                    router.replace("/garage");
                  }}
                >
                  خروج
                </button>
              </div>
              <ThemeMenu />
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
