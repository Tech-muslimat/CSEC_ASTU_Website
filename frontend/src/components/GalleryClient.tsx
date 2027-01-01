"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { API_BASE, resolveImageUrl } from "@/lib/api";
import type { PublicContentResponse } from "@/types/cms";
import styles from "./Gallery.module.css";

type Category = "All" | "Community" | "Workshops" | "Events";

type GalleryItem = {
  id: string;
  title: string;
  category: Exclude<Category, "All">;
  caption: string;
  src: string;
  alt: string;
};

const CATEGORIES: Category[] = ["All", "Community", "Workshops", "Events"];

const ITEMS: GalleryItem[] = [
  {
    id: "beginning",
    title: "Where It Started",
    category: "Community",
    caption:
      "Small study groups coming together with a shared curiosity for technology and problem-solving.",
    src: "/timeline/01-beginning.jpg",
    alt: "Students gathering around laptops in a campus study room",
  },
  {
    id: "workshops",
    title: "Peer Learning Sessions",
    category: "Workshops",
    caption:
      "Members collaborating around whiteboards and laptops to break down algorithms and concepts together.",
    src: "/timeline/02-community.jpg",
    alt: "CSEC ASTU members collaborating around laptops and a whiteboard",
  },
  {
    id: "divisions",
    title: "Multi-Division Tech Labs",
    category: "Workshops",
    caption:
      "Hands-on tracks spanning development, data science, cybersecurity, and specialized engineering topics.",
    src: "/timeline/03-horizons.jpg",
    alt: "Students participating in specialized technology workshops across multiple divisions",
  },
  {
    id: "competitions",
    title: "Contests & Hackathons",
    category: "Events",
    caption:
      "Teams turning ideas and practice into working solutions under real competition energy.",
    src: "/timeline/04-action.jpg",
    alt: "Teams of students focused on solving problems during a programming competition",
  },
  {
    id: "leaders",
    title: "The Community Ahead",
    category: "Community",
    caption:
      "Students, mentors, and club leaders continuing to build the next chapter of CSEC ASTU.",
    src: "/timeline/05-continues.jpg",
    alt: "CSEC ASTU student leaders and members standing together in a campus courtyard",
  },
];

export default function GalleryClient() {
  const [items, setItems] = useState<GalleryItem[]>(ITEMS);
  const [category, setCategory] = useState<Category>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/public/content`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicContentResponse | null) => {
        if (!active || !data?.gallery?.length) return;
        setItems(
          data.gallery.map((g) => ({
            id: g.id,
            title: g.title,
            category: g.category,
            caption: g.description,
            src: resolveImageUrl(g.imageUrl),
            alt: g.title,
          })),
        );
      })
      .catch(() => {
        // Fallback silently to bundled gallery items if backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    category === "All"
      ? items
      : items.filter((item) => item.category === category);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxIndex, filtered.length]);

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <section className={styles.section} aria-label="Club photo gallery">
      <div className={styles.container}>
        <div className={styles.filterRow}>
          <div className={styles.filters} role="group" aria-label="Filter gallery by category">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                className={`${styles.filterBtn}${category === item ? ` ${styles.filterBtnActive}` : ""}`}
                onClick={() => {
                  setCategory(item);
                  setLightboxIndex(null);
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <p className={styles.count}>
            {String(filtered.length).padStart(2, "0")} {filtered.length === 1 ? "photo" : "photos"}
          </p>
        </div>

        <div className={styles.grid}>
          {filtered.map((item, index) => {
            const isFeatured = category === "All" && index === 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.card}${isFeatured ? ` ${styles.cardFeatured}` : ""}`}
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open ${item.title}`}
              >
                <div className={styles.media}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={
                      isFeatured
                        ? "(max-width: 640px) 100vw, (max-width: 960px) 100vw, 760px"
                        : "(max-width: 640px) 100vw, (max-width: 960px) 50vw, 380px"
                    }
                    className={styles.image}
                  />
                </div>
                <div className={styles.cardMeta}>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <span className={styles.cardTag}>{item.category}</span>
                </div>
                <p className={styles.cardCaption}>{item.caption}</p>
              </button>
            );
          })}
        </div>

        <div className={styles.ctaBand}>
          <div>
            <h2 className={styles.ctaTitle}>Have photos from a CSEC ASTU event?</h2>
            <p className={styles.ctaText}>
              Sample imagery is shown here. Share real event photography to feature your chapter.
            </p>
          </div>
          <Link className={styles.ctaBtn} href="/contact">
            Share photos
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className={styles.lightboxInner}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.lightboxClose}
              aria-label="Close gallery preview"
              onClick={() => setLightboxIndex(null)}
            >
              <X size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)
                  }
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                  aria-label="Next photo"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div className={styles.lightboxMedia}>
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 960px) 100vw, 980px"
                className={styles.lightboxImage}
              />
            </div>

            <div className={styles.lightboxFooter}>
              <div className={styles.lightboxMeta}>
                <span className={styles.lightboxTag}>{activeItem.category}</span>
                <h3 className={styles.lightboxTitle}>{activeItem.title}</h3>
                <p className={styles.lightboxCaption}>{activeItem.caption}</p>
              </div>
              <span className={styles.lightboxCounter}>
                {String(lightboxIndex + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
