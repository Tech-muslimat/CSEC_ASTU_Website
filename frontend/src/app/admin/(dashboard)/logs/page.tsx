"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { apiFetch, formatRelativeTime, formatShortDate } from "@/lib/api";
import type { ActivityLog } from "@/types/cms";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

export default function AdminLogsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: ActivityLog[] }>("/api/admin/logs");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load activity logs.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ items: ActivityLog[] }>("/api/admin/logs")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load activity logs.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((log) => {
      if (actionFilter !== "all" && log.action !== actionFilter) return false;
      if (q && !`${log.summary} ${log.actorName} ${log.actorEmail} ${log.resource}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, search, actionFilter]);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Activity Logs</h2>
          <p className={styles.pageSub}>Audit trail of administrative actions, logins, uploads, and content updates.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input type="text" className={styles.searchInput} placeholder="Search logs…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={styles.select} style={{ width: "auto" }} value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
            <option value="all">All actions</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="delete">Delete</option>
            <option value="upload">Upload</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="setup">Setup</option>
          </select>
        </div>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}><div className={styles.spinner} /></div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No activity entries match your filters</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Summary</th>
                  <th>Administrator</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          log.action === "delete"
                            ? styles.badgeDanger
                            : log.action === "create" || log.action === "setup"
                              ? styles.badgePublished
                              : log.action === "upload" || log.action === "login"
                                ? styles.badgeInfo
                                : styles.badgeMuted
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td style={{ textTransform: "capitalize" }}>{log.resource}</td>
                    <td>{log.summary}</td>
                    <td>
                      <div className={styles.rowTitle}>{log.actorName}</div>
                      <div className={styles.rowSub}>{log.actorEmail}</div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div>{formatRelativeTime(log.createdAt)}</div>
                      <div className={styles.rowSub}>{formatShortDate(log.createdAt)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
