"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { resolveImageUrl, uploadImage } from "@/lib/api";
import { useToast } from "./ToastContext";
import styles from "./admin.module.css";

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
}

export function ImageUpload({
  label,
  value,
  onChange,
  placeholder = "/timeline/01-beginning.jpg or https://...",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { notify } = useToast();

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select a valid image file.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("Image must be 5 MB or smaller.", "error");
      return;
    }
    setUploading(true);
    try {
      const result = await uploadImage(file);
      onChange(result.url);
      notify("Image uploaded successfully.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Upload failed.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={styles.uploadBox}>
      <label className={styles.label}>{label}</label>
      <div className={styles.uploadRow}>
        <input
          type="text"
          className={styles.input}
          style={{ flex: "1 1 200px" }}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={15} />
          {uploading ? "Uploading…" : "Upload"}
        </button>
        {value && (
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Clear image"
            onClick={() => onChange("")}
          >
            <X size={15} />
          </button>
        )}
      </div>
      {value && (
        <div className={styles.uploadPreview}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolveImageUrl(value)} alt="Selected preview" />
        </div>
      )}
    </div>
  );
}
