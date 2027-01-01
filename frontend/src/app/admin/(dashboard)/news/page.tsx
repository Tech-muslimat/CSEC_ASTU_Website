"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { apiFetch, formatShortDate, resolveImageUrl } from "@/lib/api";
import type { ContentStatus, NewsArticle } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const EMPTY_FORM = {
  title: "",
  excerpt: "",
  content: "",
  coverImage: "",
  author: "CSEC ASTU Editorial",
  category: "Announcement",
  publishedAt: new Date().toISOString().slice(0, 10),
  status: "draft" as ContentStatus,
  featured: false,
};

export default function AdminNewsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [previewItem, setPreviewItem] = useState<NewsArticle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: NewsArticle[] }>("/api/admin/news");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load news.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: NewsArticle[] }>("/api/admin/news")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load news.", "error");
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
      if (q && !`${item.title} ${item.author} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: NewsArticle) => {
    setEditing(item);
    setForm({
      title: item.title,
      excerpt: item.excerpt,
      content: item.content,
      coverImage: item.coverImage,
      author: item.author,
      category: item.category,
      publishedAt: item.publishedAt,
      status: item.status,
      featured: item.featured,
    });
    setModalOpen(true);
  };

  const save = async (overrideStatus?: ContentStatus) => {
    const payload = overrideStatus ? { ...form, status: overrideStatus } : form;
    if (!payload.title.trim() || !payload.excerpt.trim() || !payload.content.trim()) {
      notify("Title, excerpt, and content are required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/news/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify(`Updated "${payload.title}".`);
      } else {
        await apiFetch("/api/admin/news", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(`Created "${payload.title}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save article.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/news/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete article.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>News &amp; Announcements</h2>
          <p className={styles.pageSub}>Publish club updates, contest recaps, and announcements.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
          <Plus size={16} />
          New Article
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search articles…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className={styles.select}
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | ContentStatus)}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}><div className={styles.spinner} /></div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No articles yet</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Create Article
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={styles.rowTitle}>
                        {item.title}{" "}
                        {item.featured && (
                          <Star
                            size={13}
                            style={{ display: "inline", color: "#d97706", fill: "#fbbf24" }}
                          />
                        )}
                      </div>
                      <div className={styles.rowSub}>By {item.author}</div>
                    </td>
                    <td>{item.category}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{formatShortDate(item.publishedAt)}</td>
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
                        <button type="button" className={styles.iconBtn} onClick={() => setPreviewItem(item)} aria-label={`Preview ${item.title}`}>
                          <Eye size={14} />
                        </button>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}>
                          <Pencil size={14} />
                        </button>
                        <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.title}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Edit Article" : "New Article"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} disabled={saving} onClick={() => void save("draft")}>
              Save Draft
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save("published")}>
              {saving ? "Saving…" : "Publish"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Title</label>
            <input type="text" className={styles.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Author</label>
            <input type="text" className={styles.input} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <input type="text" className={styles.input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Publication Date</label>
            <input type="date" className={styles.input} value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} />
          </div>
          <div className={styles.field} style={{ justifyContent: "flex-end" }}>
            <label className={styles.checkboxRow} style={{ height: 38 }}>
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              Featured article
            </label>
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Excerpt</label>
            <textarea className={styles.textarea} style={{ minHeight: 68 }} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Content</label>
            <RichTextEditor value={form.content} onChange={(content) => setForm({ ...form, content })} />
          </div>
          <div className={styles.fieldFull}>
            <ImageUpload label="Cover Image" value={form.coverImage} onChange={(coverImage) => setForm({ ...form, coverImage })} />
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(previewItem)} title="Article Preview" onClose={() => setPreviewItem(null)} footer={<button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setPreviewItem(null)}>Close</button>}>
        {previewItem && (
          <div className={styles.previewCard}>
            {previewItem.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={resolveImageUrl(previewItem.coverImage)} alt={previewItem.title} className={styles.previewImg} />
            )}
            <div className={styles.previewBody}>
              <span className={`${styles.badge} ${styles.badgeInfo}`} style={{ marginBottom: 10 }}>{previewItem.category}</span>
              <h3 style={{ margin: "0 0 6px", color: "#0a1f44", fontSize: 19 }}>{previewItem.title}</h3>
              <p style={{ margin: "0 0 14px", color: "#64748b", fontSize: 12.5 }}>
                {previewItem.author} · {formatShortDate(previewItem.publishedAt)}
              </p>
              <div style={{ color: "#334155", lineHeight: 1.65 }} dangerouslySetInnerHTML={{ __html: previewItem.content }} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
