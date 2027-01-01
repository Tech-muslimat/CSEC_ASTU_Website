"use client";

import { startTransition, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { API_BASE, resolveImageUrl } from "@/lib/api";
import type { PublicContentResponse } from "@/types/cms";
import styles from "./Showcase.module.css";

type ShowcaseIcon = "code" | "bolt" | "phone" | "mic" | "chat" | "cup";

type ShowcaseItem = {
  type: "project" | "event";
  title: string;
  text: string;
  details: string;
  highlights: readonly string[];
  image: string;
  icon: ShowcaseIcon;
  hue: number;
};

/* EDIT HERE: collected from public CSEC ASTU and ASTU pages. Please check each entry before publishing.
   image: path to your picture, e.g. "/images/hackathon.jpg" (leave "" to show the drawn icon). */
const ITEMS: ShowcaseItem[] = [
  {
    type: "project",
    title: "ASTU Portal",
    text: "A free and open source campus management system.",
    details:
      "Built by student developers to make campus workflows simpler, more accessible, and open for community contributions.",
    highlights: ["Open source repository", "Campus-focused tools", "Student-maintained"],
    image: "",
    icon: "code",
    hue: 172,
  },
  {
    type: "event",
    title: "National CTF",
    text: "2026: CSEC ASTU took 3rd place in the hacking competition organized by Ethio Telecom.",
    details:
      "Our cybersecurity team represented ASTU in the national capture-the-flag competition hosted by Ethio Telecom, solving practical security challenges under time pressure.",
    highlights: ["3rd place finish (2026)", "Organized by Ethio Telecom", "Cybersecurity division"],
    image: "",
    icon: "cup",
    hue: 162,
  },
  {
    type: "project",
    title: "Student Assistance",
    text: "SAS, a Student Assistance System written in Python.",
    details:
      "A Python-based assistance system designed to support students with structured guidance and quick answers to common academic questions.",
    highlights: ["Written in Python", "Student support focus", "Member-built project"],
    image: "",
    icon: "chat",
    hue: 185,
  },
  {
    type: "event",
    title: "Data Science Bootcamp",
    text: "A bootcamp in data science run by the club in 2023.",
    details:
      "A hands-on training program introducing members to data analysis, visualization, and foundational machine learning workflows.",
    highlights: ["Hosted in 2023", "Hands-on sessions", "Data Science division"],
    image: "",
    icon: "code",
    hue: 168,
  },
  {
    type: "project",
    title: "Performance Predictor",
    text: "A member project to predict student performance and field from sample data.",
    details:
      "An applied machine learning project exploring how sample academic data can help estimate student performance and field fit.",
    highlights: ["Machine learning workflow", "Built on sample data", "Member research project"],
    image: "",
    icon: "bolt",
    hue: 196,
  },
  {
    type: "event",
    title: "CPD Meet",
    text: "A bi-weekly gathering where division members share experience.",
    details:
      "Regular peer-learning sessions where members walk through solved problems, contest strategies, and lessons learned together.",
    highlights: ["Bi-weekly meetup", "Peer knowledge sharing", "Competitive Programming"],
    image: "",
    icon: "mic",
    hue: 176,
  },
  {
    type: "event",
    title: "Get to Know CSEC",
    text: "An orientation introducing the club to new members.",
    details:
      "A welcoming session helping new students discover our divisions, meet current leaders, and see how to start contributing.",
    highlights: ["New member orientation", "Division showcase", "Community onboarding"],
    image: "",
    icon: "mic",
    hue: 190,
  },
];

function ShowcaseIconSvg({ name }: { name: ShowcaseIcon }) {
  switch (name) {
    case "code":
      return <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />;
    case "bolt":
      return <path d="M13 2L4 14h7l-1 8 9-12h-7z" />;
    case "phone":
      return (
        <>
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 18h2" />
        </>
      );
    case "mic":
      return (
        <>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8" />
        </>
      );
    case "chat":
      return (
        <>
          <path d="M4 5h16v11H10l-5 4v-4H4z" />
          <path d="M8 10h.1M12 10h.1M16 10h.1" />
        </>
      );
    case "cup":
      return (
        <path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 14v5M8 20h8" />
      );
  }
}

export default function Showcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const startXRef = useRef<number | null>(null);

  const [items, setItems] = useState<ShowcaseItem[]>(ITEMS);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [dialogItem, setDialogItem] = useState<ShowcaseItem | null>(null);
  const [viewportWidth, setViewportWidth] = useState(1200);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/api/public/content`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicContentResponse | null) => {
        if (!mounted || !data?.events?.length) return;
        setItems(
          data.events.map((evt, idx) => ({
            type: evt.kind,
            title: evt.title,
            text: evt.description,
            details: `${evt.location} · ${evt.date}`,
            highlights: [evt.category, evt.kind === "project" ? "Student Project" : "Club Event", evt.date],
            image: resolveImageUrl(evt.coverImage),
            icon: evt.kind === "project" ? (idx % 2 === 0 ? "code" : "bolt") : (idx % 2 === 0 ? "cup" : "mic"),
            hue: 168 + ((idx * 10) % 30),
          })),
        );
      })
      .catch(() => {
        // Fallback silently to bundled showcase items if backend is unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  const total = items.length;

  const move = useCallback(
    (step: number) => {
      setCurrent((prev) => (prev + step + total) % total);
    },
    [total],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleResize = () => setViewportWidth(window.innerWidth);
    startTransition(() => {
      if (media.matches) setPlaying(false);
      setViewportWidth(window.innerWidth);
    });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogItem && !dialog.open) {
      dialog.showModal();
    } else if (!dialogItem && dialog.open) {
      dialog.close();
    }
  }, [dialogItem]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (dialogRef.current?.open) return;
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [move]);

  useEffect(() => {
    const handlePointerUp = (event: PointerEvent) => {
      if (startXRef.current !== null && Math.abs(event.clientX - startXRef.current) > 50) {
        move(event.clientX < startXRef.current ? 1 : -1);
      }
      startXRef.current = null;
    };
    window.addEventListener("pointerup", handlePointerUp);
    return () => window.removeEventListener("pointerup", handlePointerUp);
  }, [move]);

  useEffect(() => {
    if (!playing || dialogItem) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        move(1);
      }
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing, dialogItem, move]);

  const small = viewportWidth <= 640;
  const gap = small ? 145 : Math.min(210, viewportWidth * 0.19);

  return (
    <section className={styles.showcase} id="showcase" aria-labelledby="showcase-heading">
      <h1 id="showcase-heading" className={styles.heading}>
        CSEC ASTU projects and events
      </h1>

      <div
        className={styles.stage}
        ref={stageRef}
        aria-live="polite"
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          startXRef.current = event.clientX;
        }}
      >
        <div className={styles.empty}>Nothing matches that search.</div>

        {items.map((item, index) => {
          let d = index - current;
          if (d > total / 2) d -= total;
          if (d < -total / 2) d += total;
          const a = Math.abs(d);
          const s = Math.sign(d);
          const shown = a <= 2;
          const x = s * (a === 0 ? 0 : gap + (a - 1) * gap * 0.7 + (small ? 0 : 20));
          const isCurrent = shown && d === 0;

          const cardStyle: CSSProperties = {
            transform: `translateX(${x}px) translateZ(${-a * 110}px) rotateY(${s * 28}deg)`,
            opacity: shown ? 1 : 0,
            visibility: shown ? "visible" : "hidden",
            filter: `brightness(${1 - a * 0.18})`,
            zIndex: 10 - a,
          };

          return (
            <article
              key={item.title}
              className={`${styles.card}${isCurrent ? ` ${styles.cardOn}` : ""}`}
              style={cardStyle}
              onClick={() => {
                if (index !== current) {
                  setCurrent(index);
                }
              }}
            >
              <div className={styles.art} style={{ "--h": item.hue } as CSSProperties}>
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.title} />
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <ShowcaseIconSvg name={item.icon} />
                  </svg>
                )}
              </div>
              <div className={styles.info}>
                <small>{item.type === "project" ? "Project" : "Event"}</small>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
                <button
                  type="button"
                  tabIndex={d === 0 ? 0 : -1}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (index !== current) {
                      setCurrent(index);
                      return;
                    }
                    setDialogItem(item);
                  }}
                >
                  View details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className={styles.controls}>
        <button type="button" aria-label="Previous" onClick={() => move(-1)}>
          ←
        </button>
        <span className={styles.count}>
          {current + 1} / {total}
        </span>
        <button type="button" aria-label="Next" onClick={() => move(1)}>
          →
        </button>
        <button type="button" onClick={() => setPlaying((prev) => !prev)}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClose={() => setDialogItem(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
      >
        {dialogItem && (
          <div className={styles.dialogBody}>
            <span className={styles.dialogBadge}>
              {dialogItem.type === "project" ? "Project" : "Event"}
            </span>
            <h2>{dialogItem.title}</h2>
            <p className={styles.dialogLead}>{dialogItem.text}</p>
            <p className={styles.dialogDetails}>{dialogItem.details}</p>
            <ul className={styles.dialogList}>
              {dialogItem.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <div className={styles.dialogActions}>
              <button type="button" onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
