"use client";

import { useEffect, useRef } from "react";
import { Bold, Heading2, Italic, Link2, List, Quote, Undo2 } from "lucide-react";
import styles from "./admin.module.css";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your article content here...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (el && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    const url = window.prompt("Enter link URL (https://...)");
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
      exec("createLink", url);
    }
  };

  return (
    <div className={styles.rteWrap}>
      <div className={styles.rteToolbar} role="toolbar" aria-label="Text formatting">
        <button type="button" className={styles.rteBtn} title="Bold" onClick={() => exec("bold")}>
          <Bold size={14} />
        </button>
        <button type="button" className={styles.rteBtn} title="Italic" onClick={() => exec("italic")}>
          <Italic size={14} />
        </button>
        <button
          type="button"
          className={styles.rteBtn}
          title="Heading"
          onClick={() => exec("formatBlock", "H3")}
        >
          <Heading2 size={14} />
        </button>
        <button
          type="button"
          className={styles.rteBtn}
          title="Bullet list"
          onClick={() => exec("insertUnorderedList")}
        >
          <List size={14} />
        </button>
        <button
          type="button"
          className={styles.rteBtn}
          title="Quote"
          onClick={() => exec("formatBlock", "BLOCKQUOTE")}
        >
          <Quote size={14} />
        </button>
        <button type="button" className={styles.rteBtn} title="Insert link" onClick={handleLink}>
          <Link2 size={14} />
        </button>
        <button type="button" className={styles.rteBtn} title="Undo" onClick={() => exec("undo")}>
          <Undo2 size={14} />
        </button>
      </div>
      <div
        ref={editorRef}
        className={styles.rteArea}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
      />
    </div>
  );
}
