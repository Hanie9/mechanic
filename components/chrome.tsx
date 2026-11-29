"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { CloseIcon, Mark, MenuIcon } from "@/components/icons";
import { ThemeMenu, ThemeToggle } from "@/components/theme-controls";
import { site } from "@/lib/site";

const links = [
  { href: "/#how", label: "چطور کار می‌کند", hint: "از نشانه تا آچار", no: "۰۱" },
  { href: "/#plans", label: "تعرفه", hint: "آزاد یا ماهانه", no: "۰۲" },
  { href: "/about", label: "درباره ما", hint: "داستان گاراژه", no: "۰۳" },
  { href: "/contact", label: "تماس با ما", hint: "کارگاه و پیام", no: "۰۴" },
];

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
          <Link className="header-cta" href="/auth">
            <span>ورود</span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M12.25 8H4.25M7.1 4.7 3.8 8l3.3 3.3" />
            </svg>
          </Link>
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
                  onClick={close}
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
              <ThemeMenu />
            </div>
          </nav>
        </>
      ) : null}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>نشانه را از یار بپرس؛ کار جدی را به میز انسان بسپار. گاراژه، همراه روشنِ خودروی توست.</p>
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
        پاسخ‌های یار جای تشخیص مکانیک را نمی‌گیرند. {site.name} نسخه نمایشی رابط است.
      </div>
    </footer>
  );
}

export function Marketing({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        پرش به محتوا
      </a>
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter />
    </>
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
