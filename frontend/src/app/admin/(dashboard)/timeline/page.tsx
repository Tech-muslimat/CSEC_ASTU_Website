"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import type { ContentStatus, TimelineMilestone } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const EMPTY_FORM = {
  step: "01",
  label: "",
  year: "",
  title: "",
  description: "",
  tagsText: "",
  image: "",
  status: "published" as ContentStatus,
  order: 1,
};

export default function AdminTimelinePage() {
  const { notify } = useToast();
  const [items, setItems] = useState<TimelineMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TimelineMilestone | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimelineMilestone | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: TimelineMilestone[] }>("/api/admin/timeline");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load timeline.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: TimelineMilestone[] }>("/api/admin/timeline")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load timeline.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const openCreate = () => {
    const nextOrder = items.length + 1;
    setEditing(null);
    setForm({ ...EMPTY_FORM, step: String(nextOrder).padStart(2, "0"), order: nextOrder });
    setModalOpen(true);
  };

  const openEdit = (item: TimelineMilestone) => {
    setEditing(item);
    setForm({
      step: item.step,
      label: item.label,
      year: item.year,
      title: item.title,
      description: item.description,
      tagsText: item.tags.join(", "),
      image: item.image,
      status: item.status,
      order: item.order,
    });
    setModalOpen(true);
  };

  const save = async () => {
    const payload = {
      step: form.step.trim(),
      label: form.label.trim(),
      year: form.year.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      tags: form.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      image: form.image.trim(),
      status: form.status,
      order: Number(form.order) || 0,
    };
    if (!payload.title || !payload.description || !payload.label) {
      notify("Label, title, and description are required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/timeline/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        notify(`Updated "${payload.title}".`);
      } else {
        await apiFetch("/api/admin/timeline", { method: "POST", body: JSON.stringify(payload) });
        notify(`Created "${payload.title}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save milestone.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/timeline/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete milestone.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>History &amp; Timeline</h2>
          <p className={styles.pageSub}>Manage historical milestones, order, images, and descriptions shown on the homepage dial.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
          <Plus size={16} /> Add Milestone
        </button>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}><div className={styles.spinner} /></div>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No milestones found</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Add Milestone
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Milestone</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.order}</strong></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {m.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={resolveImageUrl(m.image)} alt="" className={styles.thumb} />
                        )}
                        <div>
                          <div className={styles.rowTitle}>{m.step} · {m.title}</div>
                          <div className={styles.rowSub}>{m.label}</div>
                        </div>
                      </div>
                    </td>
                    <td>{m.year || "—"}</td>
                    <td>
                      <span className={`${styles.badge} ${m.status === "published" ? styles.badgePublished : styles.badgeDraft}`}>
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(m)} aria-label={`Edit ${m.title}`}>
                          <Pencil size={14} />
                        </button>
                        <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(m)} aria-label={`Delete ${m.title}`}>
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
        title={editing ? "Edit Milestone" : "New Milestone"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save()}>
              {saving ? "Saving…" : "Save Milestone"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label}>Step Number</label>
            <input type="text" className={styles.input} value={form.step} onChange={(e) => setForm({ ...form, step: e.target.value })} placeholder="01" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Short Label</label>
            <input type="text" className={styles.input} value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Beginning" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Year (optional)</label>
            <input type="text" className={styles.input} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="e.g. 2015" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Display Order</label>
            <input type="number" min={0} className={styles.input} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Title</label>
            <input type="text" className={styles.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Description</label>
            <textarea className={styles.textarea} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Tags (comma separated)</label>
            <input type="text" className={styles.input} value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Shared vision, Student-led" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <select className={styles.select} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ContentStatus })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className={styles.fieldFull}>
            <ImageUpload label="Milestone Image" value={form.image} onChange={(image) => setForm({ ...form, image })} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Milestone"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
