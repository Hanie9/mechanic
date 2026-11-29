"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Brand, useScrollLock } from "@/components/chrome";
import {
  Bell,
  CarIcon,
  ChatIcon,
  CloseIcon,
  Gear,
  HomeIcon,
  Mark,
  MenuIcon,
  Wrench,
} from "@/components/icons";
import { ThemeMenu, ThemeToggle } from "@/components/theme-controls";
import { daysUntil, dueLabel, faNum } from "@/lib/format";
import { useGarage } from "@/lib/store";

const mainLinks = [
  { href: "/garage", label: "خانه", hint: "ماشین و سؤال بعدی", no: "۰۱" },
  { href: "/garage/ai", label: "سؤال", hint: "بپرس، جواب بگیر", no: "۰۲" },
  { href: "/garage/human", label: "پشتیبانی", hint: "آدم جواب می‌دهد", no: "۰۳" },
  { href: "/garage/cars", label: "ماشین‌ها", hint: "مدل و سال", no: "۰۴" },
];

const moreLinks = [
  { href: "/garage/reminders", label: "یادآورها", hint: "روغن و بیمه", no: "۰۱" },
  { href: "/garage/plan", label: "اشتراک", hint: "رایگان یا ماهانه", no: "۰۲" },
];

const dockLinks = [
  { href: "/garage", label: "خانه", Icon: HomeIcon },
  { href: "/garage/ai", label: "سؤال", Icon: ChatIcon },
  { href: "/garage/human", label: "پشتیبانی", Icon: Wrench },
  { href: "/garage/cars", label: "ماشین", Icon: CarIcon },
] as const;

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
              ? "اطلاعاتت روی همین گوشی مانده. هر وقت خواستی با همان شماره دوباره بیا داخل."
              : "با شماره موبایل وارد شو. اگر قبلاً آمده باشی، همان‌جا داخل می‌آیی."}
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
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    setOpen(false);
    setBellOpen(false);
    const root = document.documentElement;
    const body = document.body;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== body) active.blur();

    // Unlock any leftover keyboard / chat viewport locks so home & cars can scroll.
    root.classList.remove("kb-open");
    root.style.removeProperty("--app-vvh");
    root.style.removeProperty("height");
    root.style.removeProperty("max-height");
    root.style.removeProperty("overflow");
    body.style.removeProperty("height");
    body.style.removeProperty("max-height");
    body.style.removeProperty("overflow");
    body.style.removeProperty("position");
    body.style.removeProperty("top");
    body.style.removeProperty("left");
    body.style.removeProperty("right");
    body.style.removeProperty("width");

    const shell = shellRef.current;
    if (shell) {
      shell.style.removeProperty("height");
      shell.style.removeProperty("max-height");
      shell.style.removeProperty("overflow");
      shell.scrollTop = 0;
      shell.scrollLeft = 0;
    }

    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    const resetScroll = () => {
      window.scrollTo(0, 0);
      root.scrollTop = 0;
      root.scrollLeft = 0;
      body.scrollTop = 0;
      body.scrollLeft = 0;
    };

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    const timer = window.setTimeout(() => {
      resetScroll();
      root.style.scrollBehavior = prevBehavior;
    }, 0);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      root.style.scrollBehavior = prevBehavior;
    };
  }, [pathname]);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 980px)");
    const onChange = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let blurTimer = 0;
    let baseline = Math.max(window.innerHeight, window.visualViewport?.height ?? 0);

    const fieldFocused = () => {
      const node = document.activeElement;
      if (!(node instanceof HTMLElement)) return false;
      if (node.tagName === "TEXTAREA" || node.tagName === "INPUT") return true;
      return node.isContentEditable;
    };

    const syncKeyboard = () => {
      const viewport = window.visualViewport;
      const focused = fieldFocused();
      const vvHeight = viewport?.height ?? window.innerHeight;
      const covered = Math.max(0, baseline - vvHeight - (viewport?.offsetTop ?? 0));
      const shrunk = window.innerHeight < baseline - 100;
      const onChat = window.location.pathname.startsWith("/garage/ai");
      const openKeyboard = onChat && focused && (covered > 80 || shrunk || vvHeight < baseline * 0.78);
      root.classList.toggle("kb-open", openKeyboard);
      if (openKeyboard) {
        root.style.setProperty("--app-vvh", `${Math.round(vvHeight)}px`);
        if ((viewport?.offsetTop ?? 0) > 0 || window.scrollY > 0) window.scrollTo(0, 0);
      } else {
        root.style.removeProperty("--app-vvh");
        if (!focused) baseline = Math.max(window.innerHeight, vvHeight);
      }
    };

    const onFocusOut = () => {
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(syncKeyboard, 160);
    };
    const onFocusIn = () => {
      window.clearTimeout(blurTimer);
      // Only pre-mark keyboard on the AI chat page so other forms don't lock scrolling.
      if (fieldFocused() && window.location.pathname.startsWith("/garage/ai")) {
        root.classList.add("kb-open");
      }
      syncKeyboard();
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
      root.style.removeProperty("--app-vvh");
    };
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
  const isChat = pathname.startsWith("/garage/ai");

  return (
    <div className={isChat ? "shell shell--chat" : "shell"} ref={shellRef}>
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
              <small>{user.plan === "paid" ? "ماهانه" : "رایگان"}</small>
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

      <nav className="dock-nav" aria-label="جابه‌جایی سریع">
        {dockLinks.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="dock-link"
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            onClick={() => {
              window.scrollTo(0, 0);
              document.documentElement.scrollTop = 0;
              document.body.scrollTop = 0;
            }}
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {open ? (
        <>
          <button className="menu-scrim" type="button" aria-label="بستن منو" onClick={close} />
          <nav id={menuId} className="menu-drawer bay-drawer" aria-label="منوی گاراژ">
            <div className="menu-drawer-head">
              <div>
                <p className="kicker" style={{ margin: 0 }}>گاراژه من</p>
                <strong>{user.firstName}</strong>
              </div>
              <span className="menu-bay-tag">{user.plan === "paid" ? "ماهانه" : "رایگان"}</span>
            </div>
            <div className="menu-drawer-list">
              {moreLinks.map((link) => (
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
              <p className="menu-quota">امروز {faNum(user.plan === "paid" ? 10 : 1)} سؤال می‌تونی بپرسی</p>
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
