"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { apiFetch, formatShortDate, resolveImageUrl } from "@/lib/api";
import type { ContentStatus, EventItem } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const PAGE_SIZE = 6;

const EMPTY_FORM = {
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  location: "Adama Science and Technology University",
  category: "Workshop",
  kind: "event" as "event" | "project",
  coverImage: "",
  status: "draft" as ContentStatus,
  featured: false,
};

export default function AdminEventsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [kindFilter, setKindFilter] = useState<"all" | "event" | "project">("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [previewItem, setPreviewItem] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: EventItem[] }>("/api/admin/events");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load events.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: EventItem[] }>("/api/admin/events")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load events.", "error");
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
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (q && !`${item.title} ${item.category} ${item.location} ${item.description}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, search, statusFilter, kindFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: EventItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description,
      date: item.date,
      location: item.location,
      category: item.category,
      kind: item.kind,
      coverImage: item.coverImage,
      status: item.status,
      featured: item.featured,
    });
    setModalOpen(true);
  };

  const save = async (overrideStatus?: ContentStatus) => {
    const payload = overrideStatus ? { ...form, status: overrideStatus } : form;
    if (payload.title.trim().length < 2 || payload.description.trim().length < 4) {
      notify("Please enter a valid title and description.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/events/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify(`Updated "${payload.title}".`);
      } else {
        await apiFetch("/api/admin/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(`Created "${payload.title}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save event.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/events/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete event.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Events &amp; Projects</h2>
          <p className={styles.pageSub}>
            Manage club events and featured projects displayed on the public website.
          </p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
          <Plus size={16} />
          New Event
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search events or projects…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className={styles.select}
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | ContentStatus);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <select
            className={styles.select}
            style={{ width: "auto" }}
            value={kindFilter}
            onChange={(e) => {
              setKindFilter(e.target.value as "all" | "event" | "project");
              setPage(1);
            }}
          >
            <option value="all">All types</option>
            <option value="event">Events</option>
            <option value="project">Projects</option>
          </select>
        </div>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}>
            <div className={styles.spinner} />
          </div>
        ) : paged.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No events found</p>
            <p style={{ margin: 0 }}>Try adjusting your filters or create a new event.</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Create Event
            </button>
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          {item.coverImage && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={resolveImageUrl(item.coverImage)} alt="" className={styles.thumb} />
                          )}
                          <div>
                            <div className={styles.rowTitle}>
                              {item.title}{" "}
                              {item.featured && (
                                <Star
                                  size={13}
                                  style={{ display: "inline", color: "#d97706", fill: "#fbbf24" }}
                                  aria-label="Featured"
                                />
                              )}
                            </div>
                            <div className={styles.rowSub}>{item.location}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeInfo}`}>
                          {item.kind === "project" ? "Project" : "Event"}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>{formatShortDate(item.date)}</td>
                      <td>{item.category}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            item.status === "published" ? styles.badgePublished : styles.badgeDraft
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button
                            type="button"
                            className={styles.iconBtn}
                            title="Preview"
                            aria-label={`Preview ${item.title}`}
                            onClick={() => setPreviewItem(item)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className={styles.iconBtn}
                            title="Edit"
                            aria-label={`Edit ${item.title}`}
                            onClick={() => openEdit(item)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                            title="Delete"
                            aria-label={`Delete ${item.title}`}
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.pagination}>
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Event / Project" : "New Event / Project"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              disabled={saving}
              onClick={() => void save("draft")}
            >
              Save as Draft
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={saving}
              onClick={() => void save("published")}
            >
              {saving ? "Saving…" : "Publish"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Title</label>
            <input
              type="text"
              className={styles.input}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. ASTU Annual Hackathon"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Type</label>
            <select
              className={styles.select}
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value as "event" | "project" })}
            >
              <option value="event">Event</option>
              <option value="project">Project</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <input
              type="text"
              className={styles.input}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Workshop, Competition, Open Source…"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Date</label>
            <input
              type="date"
              className={styles.input}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Location</label>
            <input
              type="text"
              className={styles.input}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Description</label>
            <textarea
              className={styles.textarea}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what this event or project is about…"
            />
          </div>
          <div className={styles.fieldFull}>
            <ImageUpload
              label="Cover Image (optional)"
              value={form.coverImage}
              onChange={(coverImage) => setForm({ ...form, coverImage })}
            />
          </div>
          <div className={styles.fieldFull}>
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Feature this item on the website
            </label>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        title="Event Preview"
        onClose={() => setPreviewItem(null)}
        footer={
          <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setPreviewItem(null)}>
            Close
          </button>
        }
      >
        {previewItem && (
          <div className={styles.previewCard}>
            {previewItem.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={resolveImageUrl(previewItem.coverImage)} alt={previewItem.title} className={styles.previewImg} />
            )}
            <div className={styles.previewBody}>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <span className={`${styles.badge} ${styles.badgeInfo}`}>{previewItem.category}</span>
                <span
                  className={`${styles.badge} ${
                    previewItem.status === "published" ? styles.badgePublished : styles.badgeDraft
                  }`}
                >
                  {previewItem.status}
                </span>
              </div>
              <h3 style={{ margin: "0 0 6px", color: "#0a1f44", fontSize: 19 }}>{previewItem.title}</h3>
              <p style={{ margin: "0 0 12px", color: "#64748b", fontSize: 13 }}>
                {formatShortDate(previewItem.date)} · {previewItem.location}
              </p>
              <p style={{ margin: 0, color: "#334155", lineHeight: 1.6 }}>{previewItem.description}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Event"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
