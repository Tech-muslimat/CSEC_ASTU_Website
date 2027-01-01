"use client";

import { startTransition, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Calendar,
  ExternalLink,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AdminUser } from "@/types/cms";
import { ToastProvider, useToast } from "./ToastContext";
import styles from "./admin.module.css";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };
type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/events", label: "Events & Projects", icon: Calendar },
      { href: "/admin/news", label: "News & Announcements", icon: Newspaper },
      { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
      { href: "/admin/timeline", label: "History & Timeline", icon: History },
    ],
  },
  {
    label: "Organization",
    items: [
      { href: "/admin/members", label: "Members & Leadership", icon: Users },
      { href: "/admin/divisions", label: "Divisions & Teams", icon: Layers },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Website Settings", icon: Settings },
      { href: "/admin/logs", label: "Activity Logs", icon: Activity },
    ],
  },
];

const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

function AdminShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useToast();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("csec-theme");
    const initial =
      saved === "dark" || saved === "light"
        ? saved
        : document.body.dataset.theme === "dark"
          ? "dark"
          : "light";
    startTransition(() => setTheme(initial));
    document.documentElement.dataset.theme = initial;
    document.body.dataset.theme = initial;
  }, []);

  useEffect(() => {
    const prevBg = document.body.style.background;
    document.body.style.background = theme === "dark" ? "#000000" : "#f6f8fb";
    return () => {
      document.body.style.background = prevBg;
    };
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.body.dataset.theme = next;
    window.localStorage.setItem("csec-theme", next);
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ user: AdminUser }>("/api/auth/me")
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setChecking(false);
      })
      .catch(() => {
        if (!active) return;
        router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      notify("Signed out successfully.", "info");
    } catch {
      // ignore
    } finally {
      router.replace("/admin/login");
    }
  };

  if (checking) {
    return (
      <div className={styles.authPage}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div className={styles.spinner} />
          <p style={{ margin: 0, color: "#64748b", fontSize: 13.5 }}>Verifying admin session…</p>
        </div>
      </div>
    );
  }

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
    ) ?? ALL_NAV_ITEMS[0];

  const initials = (user?.name ?? "AD")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={styles.root}>
      <div className={styles.layout}>
        <div
          className={`${styles.sidebarBackdrop}${mobileOpen ? ` ${styles.sidebarBackdropOpen}` : ""}`}
          onClick={() => setMobileOpen(false)}
        />

        <aside
          className={`${styles.sidebar}${collapsed ? ` ${styles.sidebarCollapsed}` : ""}${
            mobileOpen ? ` ${styles.sidebarMobileOpen}` : ""
          }`}
        >
          <div className={styles.sidebarHeader}>
            <Link href="/admin" className={styles.brand} onClick={() => setMobileOpen(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/csec-logo.png" alt="CSEC ASTU" className={styles.brandLogo} />
              {!collapsed && (
                <span className={styles.brandText}>
                  <span className={styles.brandTitle}>CSEC ASTU</span>
                  <span className={styles.brandSub}>Admin Console</span>
                </span>
              )}
            </Link>
            <button
              type="button"
              className={styles.collapseBtn}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </button>
          </div>

          <nav className={styles.nav} aria-label="Admin navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className={styles.navGroup}>
                {!collapsed && <div className={styles.navGroupLabel}>{group.label}</div>}
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active =
                    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      title={collapsed ? label : undefined}
                      className={`${styles.navLink}${active ? ` ${styles.navLinkActive}` : ""}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Icon size={17} strokeWidth={1.85} />
                      {!collapsed && <span>{label}</span>}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className={styles.sidebarFooter}>
            <Link href="/" target="_blank" className={styles.publicLink} title="View Public Website">
              <ExternalLink size={15} />
              {!collapsed && <span>View Public Website</span>}
            </Link>

            <div className={styles.profileBox}>
              <div className={styles.profileMeta}>
                <span className={styles.avatar}>{initials}</span>
                {!collapsed && (
                  <span className={styles.profileText}>
                    <span className={styles.profileName}>{user?.name}</span>
                    <span className={styles.profileRole}>
                      {user?.role === "super_admin" ? "Super Admin" : "Editor"}
                    </span>
                  </span>
                )}
              </div>
              {!collapsed && (
                <button
                  type="button"
                  className={styles.logoutBtn}
                  title="Sign out"
                  aria-label="Sign out"
                  onClick={() => void handleLogout()}
                >
                  <LogOut size={15} />
                </button>
              )}
            </div>
          </div>
        </aside>

        <div className={styles.mainWrap}>
          <header className={styles.topbar}>
            <div className={styles.topbarLeft}>
              <button
                type="button"
                className={styles.mobileMenuBtn}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileOpen((o) => !o)}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div className={styles.breadcrumb}>
                <span className={styles.breadcrumbRoot}>Console</span>
                <span className={styles.breadcrumbSep}>/</span>
                <h1 className={styles.topbarTitle}>{currentNav.label}</h1>
              </div>
            </div>
            <div className={styles.topbarRight}>
              <span className={styles.livePill} title="Connected to API">
                <span className={styles.liveDot} aria-hidden="true" />
                Live
              </span>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <Link
                href="/"
                target="_blank"
                className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}
              >
                <ExternalLink size={14} />
                View Site
              </Link>
            </div>
          </header>

          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AdminShellInner>{children}</AdminShellInner>
    </ToastProvider>
  );
}
