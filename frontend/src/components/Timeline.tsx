"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { API_BASE, resolveImageUrl } from "@/lib/api";
import type { PublicContentResponse } from "@/types/cms";
import styles from "./Timeline.module.css";

type Milestone = {
  step: string;
  label: string;
  kicker: string;
  title: string;
  description: string;
  tags: [string, string];
  image: string;
  alt: string;
};

const MILESTONES: Milestone[] = [
  {
    step: "01",
    label: "Beginning",
    kicker: "01 / 05 · Beginning",
    title: "The Beginning",
    description:
      "CSEC ASTU was established with a vision to create a community where students could explore technology, share knowledge, and grow together.",
    tags: ["Shared vision", "Student-led"],
    image: "/timeline/01-beginning.jpg",
    alt: "Students gathering around laptops in a campus study room at the beginning of CSEC ASTU",
  },
  {
    step: "02",
    label: "Community",
    kicker: "02 / 05 · Community",
    title: "Building the Community",
    description:
      "The community grew by bringing together passionate students interested in programming, technology, problem-solving, and collaboration.",
    tags: ["Problem-solving", "Collaboration"],
    image: "/timeline/02-community.jpg",
    alt: "CSEC ASTU members collaborating around laptops and a whiteboard during a peer learning session",
  },
  {
    step: "03",
    label: "Horizons",
    kicker: "03 / 05 · Horizons",
    title: "Expanding Our Horizons",
    description:
      "CSEC ASTU expanded its activities into specialized divisions, including Competitive Programming, Development, Cybersecurity, Data Science, Capacity Building, Blockchain, and Social Media.",
    tags: ["7 divisions", "Specialized tracks"],
    image: "/timeline/03-horizons.jpg",
    alt: "Students participating in specialized technology workshops across multiple divisions",
  },
  {
    step: "04",
    label: "Action",
    kicker: "04 / 05 · Action",
    title: "Turning Knowledge Into Action",
    description:
      "Through practical projects, technical workshops, competitions, and collaborative initiatives, members began transforming their knowledge into real-world skills and innovative solutions.",
    tags: ["Practical projects", "Competitions"],
    image: "/timeline/04-action.jpg",
    alt: "Teams of students focused on solving problems together during a programming competition",
  },
  {
    step: "05",
    label: "Continues",
    kicker: "05 / 05 · Continues",
    title: "The Journey Continues",
    description:
      "CSEC ASTU continues to empower students, build technical talent, encourage innovation, and shape the next generation of technology leaders.",
    tags: ["Innovation", "Future leaders"],
    image: "/timeline/05-continues.jpg",
    alt: "CSEC ASTU student leaders and members standing together looking toward the future",
  },
];

export default function Timeline() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ticksRef = useRef<SVGCircleElement>(null);
  const numRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [milestones, setMilestones] = useState<Milestone[]>(MILESTONES);
  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/api/public/content`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicContentResponse | null) => {
        if (!mounted || !data?.timeline?.length) return;
        setMilestones(
          data.timeline.map((m) => ({
            step: m.step,
            label: m.label,
            kicker: m.year ? `${m.year} · ${m.label}` : `${m.step} / 0${data.timeline.length} · ${m.label}`,
            title: m.title,
            description: m.description,
            tags: [m.tags[0] ?? m.label, m.tags[1] ?? "CSEC ASTU"] as [string, string],
            image: resolveImageUrl(m.image) || "/timeline/01-beginning.jpg",
            alt: m.title,
          })),
        );
      })
      .catch(() => {
        // Fallback silently to bundled timeline milestones if backend is unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let isCompact = window.innerWidth < 1000;
    let lastActive = -1;

    const draw = () => {
      const rect = track.getBoundingClientRect();
      const maxScroll = rect.height - window.innerHeight;
      const raw = maxScroll > 0 ? -rect.top / maxScroll : 0;
      const p = Math.min(4, Math.max(0, raw * 4 || 0));
      const a = Math.round(p);

      numRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - p;
        const k = Math.max(0, 1 - Math.abs(d));
        const g = Math.round(190 - 170 * k);
        const isDark = document.body.dataset.theme === "dark";
        if (isDark) {
          const dk = Math.round(92 + 152 * k);
          el.style.color = `rgb(${dk},${dk + 4},${dk + 10})`;
        } else {
          el.style.color = `rgb(${g},${g},${g})`;
        }
        const label = el.lastElementChild as HTMLElement | null;
        if (label) {
          label.style.color = k > 0.5 ? "var(--teal)" : "var(--num-label-off)";
        }

        if (isCompact) {
          el.style.transform = `translate(${window.innerWidth / 2 + d * 150}px,55px) translate(-50%,-50%) scale(${0.35 + 0.2 * k})`;
          el.style.opacity = Math.abs(d) < 2 ? "1" : "0";
          return;
        }
        const t = (d * 26 * Math.PI) / 180;
        const r = 576 + 76 * k;
        el.style.transform = `translate(${-136 + r * Math.cos(t)}px,${342 + r * Math.sin(t)}px) translate(-50%,-50%) rotate(${d * 26}deg) scale(${0.68 + 0.32 * k})`;
        el.style.opacity = Math.abs(d) < 1.7 ? "1" : "0";
      });

      if (ticksRef.current) {
        ticksRef.current.style.strokeDashoffset = String(p * 220);
      }

      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
    };

    const fit = () => {
      isCompact = window.innerWidth < 1000;
      setCompact(isCompact);
      if (isCompact) {
        stage.style.transform = "";
      } else {
        const k = Math.min(window.innerWidth / 1900, window.innerHeight / 720) * 0.86;
        stage.style.transform = `translate(${(window.innerWidth - 1900 * k) / 2}px,${(window.innerHeight - 720 * k) / 2}px) scale(${k})`;
      }
      draw();
    };

    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    fit();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      themeObserver.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", fit);
    };
  }, []);

  const jumpToStep = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const sectionTop = track.getBoundingClientRect().top + window.scrollY;
    const maxScroll = track.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: sectionTop + (index / 4) * maxScroll,
      behavior: "smooth",
    });
  };

  return (
    <div id="timeline" className={styles.wrap}>
      <header className={styles.introHead}>
        <p className={styles.introEyebrow}>Our Story</p>
        <h2 className={styles.introTitle}>Our journey through the years.</h2>
      </header>
      <section
        ref={trackRef}
        className={`${styles.track}${compact ? ` ${styles.compact}` : ""}`}
      >
      <div className={styles.view}>
        <div className={styles.stage} ref={stageRef}>
          <div className={styles.dial} aria-hidden="true">
            <svg width="820" height="1100">
              <g transform="translate(-136 542)" fill="none">
                <circle r="378" fill="var(--soft)" stroke="var(--line)" />
                <circle r="517" stroke="var(--ring)" strokeWidth="1.5" />
                <circle
                  ref={ticksRef}
                  r="485"
                  stroke="var(--tick)"
                  strokeWidth="12"
                  strokeDasharray="1.8 13.6"
                />
                <path
                  d="M374.8 -49.3A378 378 0 0 1 374.8 49.3"
                  stroke="var(--teal)"
                  strokeWidth="4"
                />
                <circle cx="449" r="11" fill="var(--teal)" />
              </g>
            </svg>
            {milestones.map((milestone, i) => (
              <div
                key={milestone.step}
                className={styles.num}
                ref={(el) => {
                  numRefs.current[i] = el;
                }}
              >
                {milestone.step}
                <small>{milestone.label}</small>
              </div>
            ))}
          </div>

          <div className={styles.main}>
            {milestones.map((milestone, i) => (
              <section
                key={milestone.step}
                className={`${styles.panel}${active === i ? ` ${styles.panelOn}` : ""}`}
                aria-hidden={active !== i}
              >
                <div className={`${styles.kick} ${styles.mono}`}>{milestone.kicker}</div>
                <h2 className={styles.title}>{milestone.title}</h2>
                <p className={styles.sub}>CSEC ASTU</p>
                <div className={styles.tags}>
                  {milestone.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <div className={styles.body}>
                  <div
                    className={styles.card}
                    style={{
                      display: "grid",
                      gridTemplateColumns: compact ? "1fr" : "1.15fr 1fr",
                      gridTemplateRows: compact ? "58% 42%" : "1fr",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        background: "var(--soft)",
                      }}
                    >
                      <Image
                        src={milestone.image}
                        alt={milestone.alt}
                        fill
                        sizes="(max-width: 1000px) 100vw, 560px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        padding: compact ? "16px 20px" : "32px 38px",
                        borderLeft: compact ? "none" : "1px solid var(--line)",
                        borderTop: compact ? "1px solid var(--line)" : "none",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          color: "var(--ink)",
                          fontSize: compact ? "14px" : "21px",
                          lineHeight: compact ? 1.5 : 1.6,
                        }}
                      >
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            ))}

            <div className={`${styles.bars} ${styles.mono}`}>
              {milestones.map((milestone, i) => (
                <button
                  key={milestone.step}
                  type="button"
                  className={
                    i === active ? styles.barOn : i < active ? styles.barDone : undefined
                  }
                  aria-current={i === active ? true : undefined}
                  onClick={() => jumpToStep(i)}
                >
                  {milestone.step} {milestone.label}
                </button>
              ))}
            </div>
            <span className={styles.note}>CSEC ASTU · Timeline</span>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
