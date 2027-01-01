"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { apiFetch, resolveImageUrl, uploadImage } from "@/lib/api";
import type { ContentStatus, GalleryItem } from "@/types/cms";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Community" as GalleryItem["category"],
  imageUrl: "",
  status: "published" as ContentStatus,
};

export default function AdminGalleryPage() {
  const { notify } = useToast();
  const multiInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingMulti, setUploadingMulti] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | GalleryItem["category"]>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: GalleryItem[] }>("/api/admin/gallery");
      setItems(res.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load gallery.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: GalleryItem[] }>("/api/admin/gallery")
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load gallery.", "error");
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
    return items.filter((g) => {
      if (catFilter !== "all" && g.category !== catFilter) return false;
      if (q && !`${g.title} ${g.description} ${g.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, catFilter]);

  const handleMultiUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploadingMulti(true);
    let uploadedCount = 0;
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const uploaded = await uploadImage(file);
        const cleanTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        await apiFetch("/api/admin/gallery", {
          method: "POST",
          body: JSON.stringify({
            title: cleanTitle.slice(0, 100) || "Club photo",
            description: "",
            category: catFilter === "all" ? "Community" : catFilter,
            imageUrl: uploaded.url,
            status: "published",
          }),
        });
        uploadedCount += 1;
      }
      if (uploadedCount > 0) {
        notify(`Uploaded ${uploadedCount} image${uploadedCount === 1 ? "" : "s"} to the gallery.`);
        await load();
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Some images could not be uploaded.", "error");
    } finally {
      setUploadingMulti(false);
      if (multiInputRef.current) multiInputRef.current.value = "";
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      imageUrl: item.imageUrl,
      status: item.status,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.title.trim() || !form.imageUrl.trim()) {
      notify("Title and image are required.", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/gallery/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        notify(`Updated "${form.title}".`);
      } else {
        await apiFetch("/api/admin/gallery", { method: "POST", body: JSON.stringify(form) });
        notify(`Added "${form.title}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save gallery item.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/gallery/${deleteTarget.id}`, { method: "DELETE" });
      notify(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete image.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Gallery</h2>
          <p className={styles.pageSub}>Upload multiple photos, organize categories, and edit captions.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            ref={multiInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            hidden
            onChange={(e) => void handleMultiUpload(e.target.files)}
          />
          <button
            type="button"
            className={`${styles.btn} ${styles.btnCyan}`}
            disabled={uploadingMulti}
            onClick={() => multiInputRef.current?.click()}
          >
            <Upload size={15} />
            {uploadingMulti ? "Uploading…" : "Upload Multiple"}
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
            <Plus size={16} /> Add Photo
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input type="text" className={styles.searchInput} placeholder="Search gallery…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={styles.select} style={{ width: "auto" }} value={catFilter} onChange={(e) => setCatFilter(e.target.value as "all" | GalleryItem["category"])}>
            <option value="all">All categories</option>
            <option value="Community">Community</option>
            <option value="Workshops">Workshops</option>
            <option value="Events">Events</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.panel}><div className={styles.empty}><div className={styles.spinner} /></div></div>
      ) : filtered.length === 0 ? (
        <div className={styles.panel}>
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No photos found</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openCreate}>
              <Plus size={15} /> Add Photo
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.galleryGrid}>
          {filtered.map((item) => (
            <article key={item.id} className={styles.galleryCard}>
              <div className={styles.galleryMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resolveImageUrl(item.imageUrl)} alt={item.title} className={styles.galleryImg} />
              </div>
              <div className={styles.galleryCardBody}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <span className={`${styles.badge} ${styles.badgeInfo}`}>{item.category}</span>
                  <span className={`${styles.badge} ${item.status === "published" ? styles.badgePublished : styles.badgeDraft}`}>
                    {item.status}
                  </span>
                </div>
                <div className={styles.rowTitle}>{item.title}</div>
                {item.description && <div className={styles.rowSub}>{item.description}</div>}
              </div>
              <div className={styles.galleryCardFoot}>
                <button type="button" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`} onClick={() => setPreviewItem(item)}>
                  <Eye size={13} /> Preview
                </button>
                <div className={styles.actionsCell}>
                  <button type="button" className={styles.iconBtn} onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.title}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit Photo Metadata" : "Add Gallery Photo"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving} onClick={() => void save()}>
              {saving ? "Saving…" : "Save Photo"}
            </button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <div className={styles.fieldFull}>
            <ImageUpload label="Image" value={form.imageUrl} onChange={(imageUrl) => setForm({ ...form, imageUrl })} />
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Title</label>
            <input type="text" className={styles.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <select className={styles.select} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as GalleryItem["category"] })}>
              <option value="Community">Community</option>
              <option value="Workshops">Workshops</option>
              <option value="Events">Events</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <select className={styles.select} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ContentStatus })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className={`${styles.field} ${styles.fieldFull}`}>
            <label className={styles.label}>Description</label>
            <textarea className={styles.textarea} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(previewItem)} title={previewItem?.title ?? "Preview"} onClose={() => setPreviewItem(null)} footer={<button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setPreviewItem(null)}>Close</button>}>
        {previewItem && (
          <div className={styles.previewCard}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resolveImageUrl(previewItem.imageUrl)} alt={previewItem.title} className={styles.previewImg} />
            <div className={styles.previewBody}>
              <span className={`${styles.badge} ${styles.badgeInfo}`} style={{ marginBottom: 8 }}>{previewItem.category}</span>
              <p style={{ margin: 0, color: "#334155" }}>{previewItem.description || "No caption provided."}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Photo"
        message={`Delete "${deleteTarget?.title}" from the gallery?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
