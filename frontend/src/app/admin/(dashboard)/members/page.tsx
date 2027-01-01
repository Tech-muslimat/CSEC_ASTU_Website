"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import type { MemberItem } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const EMPTY_FORM = {
  fullName: "",
  role: "",
  department: "",
  bio: "",
  profileImage: "",
  isExecutive: false,
  leadershipPosition: "",
  visible: true,
  order: 0,
};

export default function AdminMembersPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<MemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterExec, setFilterExec] = useState<"all" | "exec" | "member">("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MemberItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MemberItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: MemberItem[] }>("/api/admin/members");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load members.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: MemberItem[] }>("/api/admin/members")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load members.", "error");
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
    return items.filter((m) => {
      if (filterExec === "exec" && !m.isExecutive) return false;
      if (filterExec === "member" && m.isExecutive) return false;
      if (q && !`${m.fullName} ${m.role} ${m.department} ${m.leadershipPosition}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, search, filterExec]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item: MemberItem) => {
    setEditing(item);
    setForm({
      fullName: item.fullName,
      role: item.role,
      department: item.department,
      bio: item.bio,
      profileImage: item.profileImage,
      isExecutive: item.isExecutive,
      leadershipPosition: item.leadershipPosition,
      visible: item.visible,
      order: item.order,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.fullName.trim() || !form.role.trim()) {
      notify("Full name and role are required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/members/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        notify(`Updated "${form.fullName}".`);
      } else {
        await apiFetch("/api/admin/members", { method: "POST", body: JSON.stringify(form) });
        notify(`Added "${form.fullName}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save member.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/members/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Removed "${deleteTarget.fullName}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not remove member.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Members &amp; Leadership</h2>
          <p className={styles.pageSub}>Manage executive committee roles, member profiles, and visibility.</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
          <Plus size={16} /> Add Member
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input type="text" className={styles.searchInput} placeholder="Search members…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={styles.select} style={{ width: "auto" }} value={filterExec} onChange={(e) => setFilterExec(e.target.value as "all" | "exec" | "member")}>
            <option value="all">All members</option>
            <option value="exec">Executive Committee</option>
            <option value="member">General Members</option>
          </select>
        </div>
      </div>

      <div className={styles.panel}>
        {loading ? (
          <div className={styles.empty}><div className={styles.spinner} /></div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No members added yet</p>
            <p style={{ margin: 0 }}>Add executive leaders and club members to display them on the website.</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Add First Member
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Role / Position</th>
                  <th>Department</th>
                  <th>Visibility</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {m.profileImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={resolveImageUrl(m.profileImage)} alt={m.fullName} className={styles.thumbRound} />
                        ) : (
                          <span className={styles.thumbRound}>
                            {m.fullName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className={styles.rowTitle}>{m.fullName}</div>
                          {m.isExecutive && <span className={`${styles.badge} ${styles.badgeInfo}`}>Executive</span>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={styles.rowTitle}>{m.leadershipPosition || m.role}</div>
                      {m.leadershipPosition && <div className={styles.rowSub}>{m.role}</div>}
                    </td>
                    <td>{m.department || "—"}</td>
                    <td>
                      <span className={`${styles.badge} ${m.visible ? styles.badgePublished : styles.badgeMuted}`}>
                        {m.visible ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td>{m.order}</td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button type="button" className={styles.iconBtn} onClick={() => openEdit(m)} aria-label={`Edit ${m.fullName}`}>
                          <Pencil size={14} />
                        </button>
                        <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(m)} aria-label={`Delete ${m.fullName}`}>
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
        title={editing ? "Edit Member" : "Add Member"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save()}>
              {saving ? "Saving…" : "Save Member"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label}>Full Name</label>
            <input type="text" className={styles.input} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Role</label>
            <input type="text" className={styles.input} placeholder="e.g. Software Developer" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Department</label>
            <input type="text" className={styles.input} placeholder="e.g. Computer Science & Engineering" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Leadership Position (optional)</label>
            <input type="text" className={styles.input} placeholder="e.g. President, VP, Tech Lead" value={form.leadershipPosition} onChange={(e) => setForm({ ...form, leadershipPosition: e.target.value })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Biography</label>
            <textarea className={styles.textarea} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <div className={styles.fieldFull}>
            <ImageUpload label="Profile Image" value={form.profileImage} onChange={(profileImage) => setForm({ ...form, profileImage })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Display Order</label>
            <input type="number" min={0} className={styles.input} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
          </div>
          <div className={styles.field} style={{ justifyContent: "center", gap: 8 }}>
            <label className={styles.checkboxRow}>
              <input type="checkbox" checked={form.isExecutive} onChange={(e) => setForm({ ...form, isExecutive: e.target.checked })} />
              Executive Committee Member
            </label>
            <label className={styles.checkboxRow}>
              <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} />
              Visible on public website
            </label>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Member"
        message={`Remove "${deleteTarget?.fullName}" from the club directory?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
