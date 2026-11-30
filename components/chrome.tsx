"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CloseIcon, HomeIcon, LoginIcon, Mark, MenuIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-controls";
import { site } from "@/lib/site";
import { useGarage } from "@/lib/store";

const links = [
  { href: "/#how", label: "چطور کار می‌کند", hint: "از نشانه تا آچار", no: "۰۱" },
  { href: "/#plans", label: "تعرفه", hint: "آزاد یا ماهانه", no: "۰۲" },
  { href: "/about", label: "درباره ما", hint: "داستان گاراژه", no: "۰۳" },
  { href: "/contact", label: "تماس با ما", hint: "کارگاه و پیام", no: "۰۴" },
];

const scrollMemory = new Map<string, number>();

export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const body = document.body;
    const scrollY = window.scrollY;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    };
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      window.scrollTo(0, scrollY);
    };
  }, [locked]);
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="brand" style={light ? { color: "var(--ink)" } : undefined}>
      <span className="brand-mark" style={light ? { color: "var(--brass-deep)" } : undefined}>
        <Mark />
      </span>
      <span>
        <strong>{site.name}</strong>
        <small>{site.tagline}</small>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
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
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);
  const closeOnlyForHomeAnchors = (href: string) => {
    if (href.startsWith("/#")) close();
  };

  return (
    <>
      <header className={scrolled ? "header scrolled" : "header"}>
        <div className="header-start">
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
          <Brand />
        </div>
        <nav className="desk-nav" aria-label="منوی سایت">
          {links.map((link) => (
            <Link
              key={link.href}
              className="desk-link"
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </header>
      {open ? (
        <>
          <button className="menu-scrim" type="button" aria-label="بستن منو" onClick={close} />
          <nav id={menuId} className="menu-drawer bay-drawer" aria-label="منوی سایت" tabIndex={-1}>
            <div className="menu-drawer-head">
              <div>
                <p className="kicker" style={{ margin: 0 }}>
                  نقشه گاراژه
                </p>
                <strong>{site.name}</strong>
              </div>
            </div>
            <div className="menu-drawer-list">
              {links.map((link) => (
                <Link
                  key={link.href}
                  className="menu-tile"
                  href={link.href}
                  onClick={() => closeOnlyForHomeAnchors(link.href)}
                  aria-current={pathname === link.href ? "page" : undefined}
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
              <Link className="btn btn-brass menu-drawer-cta" href="/auth" onClick={close}>
                شروع رایگان
              </Link>
            </div>
          </nav>
        </>
      ) : null}
    </>
  );
}

export function SiteDock() {
  const pathname = usePathname();
  const { ready, user } = useGarage();
  const loginHref = ready && user ? "/garage" : "/auth";
  const loginLabel = ready && user ? "گاراژه" : "ورود";
  const dockActive = pathname.startsWith("/auth") ? "auth" : "home";

  return (
    <nav className="dock-nav site-dock" data-active={dockActive} aria-label="جابه‌جایی سایت">
      <Link
        href="/"
        className="dock-link"
        aria-current={dockActive === "home" ? "page" : undefined}
        onClick={() => {
          window.scrollTo(0, 0);
        }}
      >
        <HomeIcon size={18} />
        <span>خانه</span>
      </Link>
      <Link
        href={loginHref}
        className="dock-link"
        aria-current={dockActive === "auth" ? "page" : undefined}
      >
        <LoginIcon size={18} />
        <span>{loginLabel}</span>
      </Link>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>نشانه را از دستیار بپرس؛ کار جدی را به میز انسان بسپار. گاراژه، همراه روشنِ خودروی توست.</p>
        </div>
        <div className="footer-cols">
          <div>
            <h3>نقشه سایت</h3>
            <nav className="footer-links" aria-label="نقشه سایت">
              <Link href="/#how">چطور کار می‌کند</Link>
              <Link href="/#plans">تعرفه</Link>
              <Link href="/about">درباره ما</Link>
              <Link href="/contact">تماس با ما</Link>
            </nav>
          </div>
          <div>
            <h3>کارگاه</h3>
            <div className="footer-meta">
              <p>{site.address}</p>
              <p>{site.hours}</p>
              <p>
                <a href={`tel:${site.phone}`}>{site.phoneLabel}</a>
              </p>
              <p>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap legal">
        پاسخ‌های دستیار جای تشخیص مکانیک را نمی‌گیرند. {site.name} نسخه نمایشی رابط است.
      </div>
    </footer>
  );
}

export function Marketing({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shouldRestoreFromHistoryRef = useRef(false);

  useLayoutEffect(() => {
    const previousMode = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const isReload = navigation?.type === "reload";
    const shouldPinTopOnEntry = pathname === "/" && !window.location.hash && isReload;
    if (!shouldPinTopOnEntry) {
      return () => {
        window.history.scrollRestoration = previousMode;
      };
    }

    const scrollTop = () => window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    scrollTop();
    const frame = window.requestAnimationFrame(scrollTop);
    const timer = window.setTimeout(scrollTop, 0);
    window.addEventListener("load", scrollTop, { once: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("load", scrollTop);
      window.history.scrollRestoration = previousMode;
    };
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      shouldRestoreFromHistoryRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const saveScroll = () => {
      scrollMemory.set(pathname, window.scrollY);
    };
    saveScroll();
    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => {
      saveScroll();
      window.removeEventListener("scroll", saveScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const isHistoryNavigation = shouldRestoreFromHistoryRef.current;
    shouldRestoreFromHistoryRef.current = false;

    if (isHistoryNavigation) {
      const savedScroll = scrollMemory.get(pathname);
      if (typeof savedScroll !== "number") return;

      const normalized = savedScroll <= 2 ? 0 : savedScroll;
      if (Math.abs(window.scrollY - normalized) <= 2) return;

      const frame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: normalized, behavior: "auto" });
      });
      return () => window.cancelAnimationFrame(frame);
    }

    if (window.location.hash) return;
    if (window.scrollY <= 2) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const id = decodeURIComponent(hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const frame = window.requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, [pathname]);

  return (
    <div className="marketing-shell">
      <a className="skip" href="#content">
        پرش به محتوا
      </a>
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter />
      <SiteDock />
    </div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return (
    <div
      ref={setNode}
      className={shown ? `reveal in ${className ?? ""}` : `reveal ${className ?? ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
