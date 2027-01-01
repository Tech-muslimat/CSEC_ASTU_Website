"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  FileEdit,
  Image as ImageIcon,
  Newspaper,
  Plus,
  Users,
} from "lucide-react";
import { apiFetch, formatRelativeTime } from "@/lib/api";
import type { OverviewResponse } from "@/types/cms";
import styles from "@/components/admin/admin.module.css";

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<OverviewResponse>("/api/admin/overview")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className={styles.empty}>
        <div className={styles.spinner} />
        <p style={{ margin: 0 }}>Loading overview…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`${styles.authAlert} ${styles.authAlertError}`}>
        {error || "Could not load dashboard metrics."}
      </div>
    );
  }

  const statCards = [
    { label: "Published Events", value: data.stats.totalPublishedEvents, icon: Calendar, href: "/admin/events" },
    { label: "Upcoming", value: data.stats.upcomingEvents, icon: Clock, href: "/admin/events" },
    { label: "News Articles", value: data.stats.totalNews, icon: Newspaper, href: "/admin/news" },
    { label: "Members", value: data.stats.totalMembers, icon: Users, href: "/admin/members" },
    { label: "Gallery Photos", value: data.stats.totalGallery, icon: ImageIcon, href: "/admin/gallery" },
    { label: "Drafts", value: data.stats.draftCount, icon: FileEdit, href: "/admin/events" },
  ];

  const totalContent = Math.max(
    1,
    data.stats.totalPublishedEvents +
      data.stats.totalNews +
      data.stats.totalGallery +
      data.stats.totalDivisions +
      data.stats.totalTimeline,
  );

  const breakdown = [
    { label: "Events & Projects", count: data.stats.totalPublishedEvents, color: "#0891b2" },
    { label: "Divisions", count: data.stats.totalDivisions, color: "#0f7266" },
    { label: "Gallery Photos", count: data.stats.totalGallery, color: "#2563eb" },
    { label: "Timeline Milestones", count: data.stats.totalTimeline, color: "#7c3aed" },
    { label: "News Articles", count: data.stats.totalNews, color: "#d97706" },
  ];

  return (
    <div>
      <section className={styles.heroBanner}>
        <div>
          <p className={styles.heroEyebrow}>CSEC ASTU · Management Console</p>
          <h2 className={styles.heroTitle}>Everything in one clean workspace.</h2>
          <p className={styles.heroSub}>
            {data.stats.totalDivisions} divisions · {data.stats.totalTimeline} milestones ·{" "}
            {data.stats.draftCount} draft{data.stats.draftCount === 1 ? "" : "s"} waiting for review
          </p>
        </div>
        <div className={styles.heroActions}>
          <Link href="/admin/gallery" className={`${styles.btn} ${styles.btnSecondary}`}>
            <ImageIcon size={15} />
            Upload Photos
          </Link>
          <Link href="/admin/news" className={`${styles.btn} ${styles.btnSecondary}`}>
            <Plus size={15} />
            New Article
          </Link>
          <Link href="/admin/events" className={`${styles.btn} ${styles.btnPrimary}`}>
            <Plus size={15} />
            New Event
          </Link>
        </div>
      </section>

      <div className={styles.statsGrid}>
        {statCards.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className={styles.statCard} style={{ textDecoration: "none" }}>
            <div style={{ minWidth: 0 }}>
              <div className={styles.statLabel}>{label}</div>
              <div className={styles.statValue}>{value}</div>
            </div>
            <div className={styles.statRight}>
              <div className={styles.statIcon} aria-hidden="true">
                <Icon size={17} />
              </div>
              <ArrowUpRight size={14} className={styles.statArrow} aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>

      <section className={styles.panel} style={{ marginBottom: 18 }}>
        <div className={styles.panelHeader}>
          <h3 className={styles.panelTitle}>Content Breakdown</h3>
          <span className={styles.fieldHint}>{totalContent} total live items</span>
        </div>
        <div className={styles.panelBody}>
          <div className={styles.breakdownList}>
            {breakdown.map((row) => {
              const pct = Math.round((row.count / totalContent) * 100);
              return (
                <div key={row.label} className={styles.breakdownRow}>
                  <div className={styles.breakdownMeta}>
                    <span className={styles.breakdownLabel}>{row.label}</span>
                    <span className={styles.breakdownVal}>
                      {row.count} · {pct}%
                    </span>
                  </div>
                  <div className={styles.breakdownTrack}>
                    <div
                      className={styles.breakdownFill}
                      style={{ width: `${Math.max(pct, row.count > 0 ? 4 : 0)}%`, background: row.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className={styles.twoCol}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recently Published</h3>
            <Link href="/admin/events" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>
              Manage <ArrowRight size={13} />
            </Link>
          </div>
          {data.recentPublished.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Nothing published yet</p>
              <p style={{ margin: 0 }}>Create an event, article, or photo to see it here.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {data.recentPublished.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  className={styles.listItem}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className={styles.rowTitle}>{item.title}</div>
                    <div className={styles.rowSub}>{formatRelativeTime(item.updatedAt)}</div>
                  </div>
                  <span className={`${styles.badge} ${styles.badgeInfo}`}>{item.type}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recent Activity</h3>
            <Link href="/admin/logs" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>
              View logs <ArrowRight size={13} />
            </Link>
          </div>
          {data.recentActivities.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>No activity yet</p>
              <p style={{ margin: 0 }}>Admin actions will appear here.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {data.recentActivities.slice(0, 6).map((log) => (
                <div key={log.id} className={styles.listItem}>
                  <div style={{ minWidth: 0 }}>
                    <div className={styles.rowTitle}>{log.summary}</div>
                    <div className={styles.rowSub}>
                      {log.actorName} · {formatRelativeTime(log.createdAt)}
                    </div>
                  </div>
                  <span
                    className={`${styles.badge} ${
                      log.action === "delete"
                        ? styles.badgeDanger
                        : log.action === "create"
                          ? styles.badgePublished
                          : styles.badgeMuted
                    }`}
                  >
                    {log.action}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
