"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { DivisionItem } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const EMPTY_FORM = {
  name: "",
  color: "#0f7266",
  description: "",
  tagsText: "",
  leader: "",
  image: "",
  visible: true,
  order: 1,
};

export default function AdminDivisionsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<DivisionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DivisionItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DivisionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: DivisionItem[] }>("/api/admin/divisions");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load divisions.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: DivisionItem[] }>("/api/admin/divisions")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load divisions.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item: DivisionItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      color: item.color,
      description: item.description,
      tagsText: item.tags.join(", "),
      leader: item.leader,
      image: item.image,
      visible: item.visible,
      order: item.order,
    });
    setModalOpen(true);
  };

  const save = async () => {
    const payload = {
      name: form.name.trim(),
      color: form.color.trim(),
      description: form.description.trim(),
      tags: form.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      leader: form.leader.trim(),
      image: form.image.trim(),
      visible: form.visible,
      order: Number(form.order) || 0,
    };
    if (!payload.name || !payload.description) {
      notify("Division name and description are required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/divisions/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        notify(`Updated "${payload.name}".`);
      } else {
        await apiFetch("/api/admin/divisions", { method: "POST", body: JSON.stringify(payload) });
        notify(`Created "${payload.name}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save division.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/divisions/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete division.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Divisions &amp; Teams</h2>
          <p className={styles.pageSub}>Manage specialized club tracks, descriptions, leaders, ordering, and visibility.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
          <Plus size={16} /> New Division
        </button>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}><div className={styles.spinner} /></div>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No divisions found</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Create Division
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Division</th>
                  <th>Leader</th>
                  <th>Tags</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d.id}>
                    <td>{d.order}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span className={styles.colorSwatch} style={{ background: d.color }} />
                        <div>
                          <div className={styles.rowTitle}>{d.name}</div>
                          <div className={styles.rowSub} style={{ maxWidth: 340, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {d.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{d.leader || "—"}</td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {d.tags.map((tag) => (
                          <span key={tag} className={`${styles.badge} ${styles.badgeMuted}`}>{tag}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${d.visible ? styles.badgePublished : styles.badgeMuted}`}>
                        {d.visible ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(d)} aria-label={`Edit ${d.name}`}>
                          <Pencil size={14} />
                        </button>
                        <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(d)} aria-label={`Delete ${d.name}`}>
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
        title={editing ? "Edit Division" : "New Division"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save()}>
              {saving ? "Saving…" : "Save Division"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label}>Name</label>
            <input type="text" className={styles.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Accent Color (hex)</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} style={{ width: 42, height: 38, border: "1px solid #e2e8f0", borderRadius: 8, padding: 2 }} />
              <input type="text" className={styles.input} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Division Leader</label>
            <input type="text" className={styles.input} value={form.leader} onChange={(e) => setForm({ ...form, leader: e.target.value })} placeholder="Leader full name" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Display Order</label>
            <input type="number" min={0} className={styles.input} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Description</label>
            <textarea className={styles.textarea} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Tags (comma separated)</label>
            <input type="text" className={styles.input} value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Algorithms, ETCPC, ICPC" />
          </div>
          <div className={styles.fieldFull}>
            <ImageUpload label="Division Image (optional)" value={form.image} onChange={(image) => setForm({ ...form, image })} />
          </div>
          <div className={styles.fieldFull}>
            <label className={styles.checkboxRow}>
              <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} />
              Visible on public website
            </label>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Division"
        message={`Permanently delete "${deleteTarget?.name}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
