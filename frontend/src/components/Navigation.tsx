"use client";

import { startTransition, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";

type Theme = "light" | "dark";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
] as const;

export default function Navigation() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("light");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("csec-theme") as Theme | null;
    const initialTheme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    startTransition(() => setTheme(initialTheme));
    document.documentElement.dataset.theme = initialTheme;
    document.body.dataset.theme = initialTheme;

    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    document.body.dataset.theme = nextTheme;
    window.localStorage.setItem("csec-theme", nextTheme);
  };

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <nav className="site-nav" aria-label="Primary navigation">
        <Link className="site-brand" href="/" onClick={() => setMenuOpen(false)}>
          <Image
            src="/csec-logo.png"
            alt="CSEC ASTU"
            width={46}
            height={38}
            className="site-logo"
            priority
          />
        </Link>

        <div className="site-links">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={isActive ? "is-active" : undefined}
                aria-current={isActive ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="site-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
          </button>
          <Link
            className={`site-signin${pathname === "/contact" ? " is-active" : ""}`}
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
          >
            Contact
          </Link>
          <Link className="site-cta" href="/contact">Partner with us</Link>
          <button
            className="site-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="site-mobile-menu">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={isActive ? "is-active" : undefined}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            className={pathname === "/contact" ? "is-active" : undefined}
            aria-current={pathname === "/contact" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Contact
          </Link>
          <Link
            className="site-mobile-cta"
            href="/contact"
            onClick={() => setMenuOpen(false)}
          >
            Partner with us
          </Link>
        </div>
      )}
    </header>
  );
}
