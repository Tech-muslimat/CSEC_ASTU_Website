"use client";

import { startTransition, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

const NAV_LINKS = [
  { href: "/#hero", id: "hero", label: "Home", isRoute: false },
  { href: "/#divisions", id: "divisions", label: "Divisions", isRoute: false },
  { href: "/#alumni", id: "alumni", label: "Alumni", isRoute: false },
  { href: "/#timeline", id: "timeline", label: "Timeline", isRoute: false },
  { href: "/about", id: "about", label: "About", isRoute: true },
] as const;

export default function Navigation() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("light");
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");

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
    if (pathname !== "/") return;

    const sectionLinks = NAV_LINKS.filter((link) => !link.isRoute);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    );

    sectionLinks.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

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
        <Link className="site-brand" href="/">
          <span className="site-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="4" y="4" width="3" height="12" rx="1.5" fill="#fff" />
              <path d="M12.5 4L16 4L10.5 16L7 16L12.5 4Z" fill="#0f7266" />
            </svg>
          </span>
          <span>CSEC ASTU</span>
        </Link>

        <div className="site-links">
          {NAV_LINKS.map(({ href, id, label, isRoute }) => {
            const isActive = isRoute
              ? pathname === href
              : pathname === "/" && activeId === id;
            return (
              <Link
                key={id}
                href={href}
                className={isActive ? "is-active" : undefined}
                aria-current={isActive ? (isRoute ? "page" : "location") : undefined}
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
          <a className="site-signin" href="mailto:csec@astu.edu.et">Contact</a>
          <a className="site-cta" href="mailto:csec@astu.edu.et">Partner with us</a>
        </div>
      </nav>
    </header>
  );
}
