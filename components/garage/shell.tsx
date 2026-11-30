"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Brand, useScrollLock } from "@/components/chrome";
import {
  Bell,
  ChartIcon,
  ChatIcon,
  CloseIcon,
  Gear,
  LogoutIcon,
  Mark,
  MenuIcon,
  Wrench,
} from "@/components/icons";
import { ThemeToggle } from "@/components/theme-controls";
import { daysUntil, dueLabel, faNum } from "@/lib/format";
import { useGarage } from "@/lib/store";

const mainLinks = [
  { href: "/garage", label: "مدیریت", hint: "اشتراک و ماشین", no: "۰۱" },
  { href: "/garage/support", label: "پشتیبانی", hint: "هوش مصنوعی یا انسان", no: "۰۲" },
  { href: "/garage/cars", label: "ماشین‌ها", hint: "مدل و سال", no: "۰۳" },
];

const adminMainLinks = [
  { href: "/garage", label: "آمار", hint: "کاربران و درآمد", no: "۰۱" },
  { href: "/garage/support", label: "پشتیبانی", hint: "پاسخ به کاربران", no: "۰۲" },
];

const moreLinks = [
  { href: "/garage/reminders", label: "یادآورها", hint: "روغن و بیمه", no: "۰۱" },
  { href: "/garage/plan", label: "اشتراک", hint: "رایگان یا ماهانه", no: "۰۲" },
];

const dockLinks = [
  { href: "/garage", label: "مدیریت", Icon: Gear },
  { href: "/garage/support", label: "پشتیبانی", Icon: Wrench },
] as const;

const adminDockLinks = [
  { href: "/garage", label: "آمار", Icon: ChartIcon },
  { href: "/garage/support", label: "پشتیبانی", Icon: ChatIcon },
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
    <div className={`closed-bay${farewell ? " is-farewell" : ""}`}>
      <div className="closed-glow" aria-hidden="true" />
      <header className="closed-bar">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="closed-stage">
        <div className="closed-card">
          <div className="shutter" aria-hidden="true">
            <span className="shutter-face">
              <i />
              <b />
            </span>
          </div>
          <p className="closed-chip">{farewell ? "چراغ خاموش شد" : "در بسته است"}</p>
          <h1>{farewell ? "در گاراژه بسته شد" : "در گاراژه بسته است"}</h1>
          <p className="closed-lede">
            {farewell
              ? "اطلاعاتت روی همین گوشی مانده. هر وقت خواستی با همان شماره دوباره بیا داخل."
              : "با شماره موبایل وارد شو. اگر قبلاً آمده باشی، همان‌جا داخل می‌آیی."}
          </p>
          <div className="closed-actions">
            <Link className="closed-cta" href="/auth">
              <span>{farewell ? "باز کردن دوباره" : "ورود با موبایل"}</span>
              <span className="closed-cta-go" aria-hidden="true">
                <svg viewBox="0 0 16 16">
                  <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
                </svg>
              </span>
            </Link>
            <Link className="closed-secondary" href="/">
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

function isDockCurrent(pathname: string, href: string, admin: boolean) {
  if (href === "/garage") {
    if (admin) return pathname === "/garage";
    return (
      pathname === "/garage" ||
      pathname.startsWith("/garage/cars") ||
      pathname.startsWith("/garage/plan") ||
      pathname.startsWith("/garage/reminders")
    );
  }
  if (href === "/garage/support") {
    if (admin) return pathname.startsWith("/garage/support");
    return (
      pathname.startsWith("/garage/support") ||
      pathname.startsWith("/garage/ai") ||
      pathname.startsWith("/garage/human")
    );
  }
  return pathname.startsWith(href);
}

export function GarageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, logout, isAdmin } = useGarage();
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
    root.classList.remove("chat-lock");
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

    const onChat =
      pathname.startsWith("/garage/ai") ||
      pathname.startsWith("/garage/human") ||
      /^\/garage\/support\/[^/]+$/.test(pathname);

    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    const pinTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      root.scrollTop = 0;
      root.scrollLeft = 0;
      body.scrollTop = 0;
      body.scrollLeft = 0;
      if (shell) {
        shell.scrollTop = 0;
        shell.scrollLeft = 0;
      }
    };

    const lockChatViewport = () => {
      // Prefer the small viewport so layout matches “URL bar visible”.
      const vv = window.visualViewport?.height ?? window.innerHeight;
      const height = Math.round(Math.min(vv, window.innerHeight));
      root.classList.add("chat-lock");
      root.style.setProperty("--app-vvh", `${height}px`);
      root.style.overflow = "hidden";
      root.style.height = "100%";
      root.style.maxHeight = "100%";
      body.style.overflow = "hidden";
      body.style.position = "fixed";
      body.style.top = "0";
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
      body.style.height = "100%";
      body.style.maxHeight = "100%";
      if (shell) {
        shell.style.height = "var(--app-vvh, 100svh)";
        shell.style.maxHeight = "var(--app-vvh, 100svh)";
        shell.style.overflow = "hidden";
      }
    };

    pinTop();
    if (onChat) lockChatViewport();
    pinTop();

    const frame = window.requestAnimationFrame(() => {
      pinTop();
      if (onChat) lockChatViewport();
    });
    const timers = [0, 50, 120, 250].map((ms) =>
      window.setTimeout(() => {
        pinTop();
        if (onChat) lockChatViewport();
        if (ms === 250) root.style.scrollBehavior = prevBehavior;
      }, ms),
    );

    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
      root.style.scrollBehavior = prevBehavior;
      root.classList.remove("chat-lock");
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
      const path = window.location.pathname;
      const onChat =
        path.startsWith("/garage/ai") ||
        path.startsWith("/garage/human") ||
        /^\/garage\/support\/[^/]+$/.test(path);
      const openKeyboard = onChat && focused && (covered > 80 || shrunk || vvHeight < baseline * 0.78);
      root.classList.toggle("kb-open", openKeyboard);
      if (onChat) {
        root.style.setProperty("--app-vvh", `${Math.round(vvHeight)}px`);
        if ((viewport?.offsetTop ?? 0) > 0 || window.scrollY > 0) {
          window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        }
      } else if (!openKeyboard) {
        root.style.removeProperty("--app-vvh");
      }
      if (!focused) baseline = Math.max(window.innerHeight, vvHeight);
    };

    const onFocusOut = () => {
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(syncKeyboard, 160);
    };
    const onFocusIn = () => {
      window.clearTimeout(blurTimer);
      // Only pre-mark keyboard on the AI chat page so other forms don't lock scrolling.
      const path = window.location.pathname;
      const onChat =
        path.startsWith("/garage/ai") ||
        path.startsWith("/garage/human") ||
        /^\/garage\/support\/[^/]+$/.test(path);
      if (fieldFocused() && onChat) {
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

  const soon = !isAdmin && user.plan === "paid"
    ? user.reminders.filter((item) => daysUntil(item.date) <= 14)
    : [];
  const close = () => setOpen(false);
  const isChat =
    pathname.startsWith("/garage/ai") ||
    pathname.startsWith("/garage/human") ||
    /^\/garage\/support\/[^/]+$/.test(pathname);
  const activeDock = isAdmin ? adminDockLinks : dockLinks;
  const dockActive = isDockCurrent(pathname, "/garage/support", isAdmin) ? "support" : "manage";
  const deskLinks = isAdmin ? adminMainLinks : [...mainLinks, ...moreLinks];
  const drawerLinks = isAdmin ? adminMainLinks : moreLinks;

  return (
    <div className={isChat ? "shell shell--chat" : "shell"} ref={shellRef}>
      <header className="topbar">
        <div className="header-start">
          {!isAdmin ? (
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
          ) : null}
          <Link href="/garage" className="brand brand--garage" aria-label={isAdmin ? "پنل ادمین" : "مدیریت گاراژه"}>
            <span className="brand-mark" aria-hidden="true">
              <Mark size={28} />
            </span>
            <span>
              <strong>{user.firstName}</strong>
              <small>{isAdmin ? "ادمین" : user.plan === "paid" ? "ماهانه" : "رایگان"}</small>
            </span>
          </Link>
        </div>
        <nav className="desk-nav" aria-label="منوی گاراژ">
          {deskLinks.map((link) => (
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
          {!isAdmin ? (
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
          ) : null}
        </nav>
        <div className="header-actions">
          {!isAdmin ? (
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
          ) : (
            <button
              className="header-out"
              type="button"
              onClick={() => {
                sessionStorage.setItem(CLOSED_KEY, "1");
                logout();
                router.replace("/garage");
              }}
            >
              <LogoutIcon size={16} />
              <span>خروج</span>
            </button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="garage-frame">
        <div className="garage-main">{children}</div>
      </div>

      {!isChat ? (
        <nav className="dock-nav" data-active={dockActive} aria-label="جابه‌جایی سریع">
          {activeDock.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="dock-link"
              aria-current={isDockCurrent(pathname, href, isAdmin) ? "page" : undefined}
              onClick={() => {
                window.scrollTo(0, 0);
                document.documentElement.scrollTop = 0;
                document.body.scrollTop = 0;
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      ) : null}

      {!isAdmin && open ? (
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
              {drawerLinks.map((link) => (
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
              <p className="menu-quota">
                {`امروز ${faNum(user.plan === "paid" ? 10 : 1)} سؤال می‌تونی بپرسی`}
              </p>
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
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
