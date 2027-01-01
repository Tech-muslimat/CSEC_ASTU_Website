"use client";

import { startTransition, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

export default function Navigation() {
  const [theme, setTheme] = useState<Theme>("light");
  const [scrolled, setScrolled] = useState(false);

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
        <a className="site-brand" href="#hero">
          <span className="site-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="4" y="4" width="3" height="12" rx="1.5" fill="#fff" />
              <path d="M12.5 4L16 4L10.5 16L7 16L12.5 4Z" fill="#0f7266" />
            </svg>
          </span>
          <span>CSEC ASTU</span>
        </a>

        <div className="site-links">
          <a href="#hero">Home</a>
          <a href="#divisions">Divisions</a>
          <a href="#alumni">Alumni</a>
          <a href="#timeline">Timeline</a>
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
