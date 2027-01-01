"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { API_BASE } from "@/lib/api";
import type { PublicContentResponse } from "@/types/cms";

type Division = {
  name: string;
  color: string;
  text: string;
  tags: readonly string[];
  symbol: (context: CanvasRenderingContext2D) => void;
};

const divisions: Division[] = [
  {
    name: "Competitive Programming",
    color: "#1557b0",
    text: "Weekly problem-solving sessions, mock contests, and algorithmic training that prepare members for ETCPC and ICPC competitions.",
    tags: ["Algorithms", "ETCPC", "ICPC"],
    symbol: (context) => {
      drawLine(context, [30, 25], [8, 50], [30, 75]);
      drawLine(context, [70, 25], [92, 50], [70, 75]);
      drawLine(context, [58, 18], [42, 82]);
    },
  },
  {
    name: "Development",
    color: "#c94f08",
    text: "Hands-on collaboration to design, build, and ship modern web and mobile applications while practicing real-world engineering workflows.",
    tags: ["Web Apps", "Mobile", "Engineering"],
    symbol: (context) => {
      [0, 1.05, 2.1].forEach((angle) => drawRing(context, 50, 50, 44, 16, angle));
      drawRing(context, 50, 50, 4);
    },
  },
  {
    name: "Data Science",
    color: "#7b35c4",
    text: "Exploring analytics, visualization, and machine learning to transform raw datasets into practical insights and intelligent models.",
    tags: ["Analytics", "Machine Learning", "Python"],
    symbol: (context) => {
      [20, 42, 64, 82].forEach((y) => drawRing(context, 50, y, 32, 10));
      drawLine(context, [18, 20], [18, 82]);
      drawLine(context, [82, 20], [82, 82]);
    },
  },
  {
    name: "Cybersecurity",
    color: "#0b7d45",
    text: "Studying how systems, networks, and applications break so members can think critically, test ethically, and defend against real threats.",
    tags: ["Network Security", "CTF", "Defense"],
    symbol: (context) => {
      drawRing(context, 50, 58, 14);
      [[14, 20], [50, 10], [86, 20], [10, 60], [90, 60], [24, 90], [76, 90]].forEach(([x, y]) => {
        drawLine(context, [50, 58], [x, y]);
        drawRing(context, x, y, 4);
      });
    },
  },
  {
    name: "Blockchain",
    color: "#a52fc9",
    text: "Exploring decentralized systems, smart contracts, and fintech concepts through peer research and collaborative experimentation.",
    tags: ["Web3", "Smart Contracts", "Fintech"],
    symbol: (context) => {
      [[36, 10], [10, 60], [62, 60]].forEach(([x, y]) => context.strokeRect(x, y, 28, 28));
      drawLine(context, [36, 28], [22, 52]);
      drawLine(context, [64, 28], [78, 52]);
      drawLine(context, [42, 82], [58, 82]);
    },
  },
  {
    name: "Capacity Building",
    color: "#9a6700",
    text: "Guiding new members from programming fundamentals to their first completed projects through structured mentorship and workshops.",
    tags: ["Fundamentals", "Mentorship", "Workshops"],
    symbol: (context) => {
      [[10, 66], [39, 44], [68, 20]].forEach(([x, y]) => context.strokeRect(x, y, 22, 90 - y));
    },
  },
  {
    name: "Social Media",
    color: "#c22f66",
    text: "Capturing events, sharing student achievements, and crafting stories that connect CSEC ASTU with the wider tech community.",
    tags: ["Storytelling", "Content", "Outreach"],
    symbol: (context) => {
      [8, 23, 40].forEach((radius) => drawRing(context, 50, 50, radius));
    },
  },
];

function drawLine(context: CanvasRenderingContext2D, ...points: Array<[number, number]>) {
  context.beginPath();
  points.forEach(([x, y], index) => index === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
  context.stroke();
}

function drawRing(context: CanvasRenderingContext2D, x: number, y: number, radiusX: number, radiusY = radiusX, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, angle, 0, Math.PI * 2);
  context.stroke();
}

export default function Divisions() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [divisionItems, setDivisionItems] = useState<Division[]>(divisions);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/api/public/content`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicContentResponse | null) => {
        if (!mounted || !data?.divisions?.length) return;
        setDivisionItems(
          data.divisions.map((item, idx) => {
            const match =
              divisions.find((d) => d.name.toLowerCase() === item.name.toLowerCase()) ??
              divisions[idx % divisions.length]!;
            return {
              name: item.name,
              color: item.color || match.color,
              text: item.description,
              tags: item.tags?.length ? item.tags : match.tags,
              symbol: match.symbol,
            };
          }),
        );
      })
      .catch(() => {
        // Fallback silently to bundled divisions when backend is unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offscreen = document.createElement("canvas");
    offscreen.width = offscreen.height = 100;
    const offscreenContext = offscreen.getContext("2d", { willReadFrequently: true });
    if (!offscreenContext) return;

    const count = window.innerWidth < 700 ? 700 : 1400;
    const shapes = divisions.map((division) => {
      offscreenContext.clearRect(0, 0, 100, 100);
      offscreenContext.lineWidth = 5;
      division.symbol(offscreenContext);
      const pixels = offscreenContext.getImageData(0, 0, 100, 100).data;
      const points: Array<[number, number]> = [];
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 128) points.push([(i >> 2) % 100, (i >> 2) / 100 | 0]);
      }
      return Array.from({ length: count }, () => points[Math.floor(Math.random() * points.length)] ?? [50, 50]);
    });

    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      k: 0.04 + Math.random() * 0.08,
    }));
    let frame = 0;
    let visible = false;

    const draw = (time: number) => {
      context.clearRect(0, 0, 600, 600);
      context.fillStyle = divisions[activeRef.current].color;
      dots.forEach((dot, index) => {
        const [x, y] = shapes[activeRef.current][index];
        const ease = reducedMotion ? 1 : dot.k;
        const drift = reducedMotion ? 0 : Math.sin(time / 500 + index) * 0.6;
        dot.x += (x - dot.x) * ease;
        dot.y += (y - dot.y) * ease;
        context.fillRect((dot.x + drift) * 5.6 + 20, (dot.y + drift) * 5.6 + 20, 6, 6);
      });
    };

    const loop = (time: number) => {
      if (visible) draw(time);
      frame = requestAnimationFrame(loop);
    };

    const show = (index: number) => {
      if (index === activeRef.current) return;
      activeRef.current = index;
      setActiveIndex(index);
      section.style.setProperty("--division-color", divisions[index].color);
      if (reducedMotion) draw(0);
    };

    const updateFromScroll = () => {
      const step = (section.offsetHeight - window.innerHeight) / divisions.length;
      if (step <= 0) return;
      const index = Math.max(0, Math.min(divisions.length - 1, Math.floor((window.scrollY - section.offsetTop) / step)));
      show(index);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && reducedMotion) draw(0);
    });

    canvas.width = canvas.height = 600;
    section.style.setProperty("--division-color", divisions[0].color);
    observer.observe(section);
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    frame = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateFromScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const jumpToDivision = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const step = (section.offsetHeight - window.innerHeight) / divisionItems.length;
    window.scrollTo({ top: section.offsetTop + step * (index + 0.5), behavior: "smooth" });
  };

  const safeIndex = Math.min(activeIndex, divisionItems.length - 1);
  const division = divisionItems[safeIndex] ?? divisions[0]!;

  return (
    <div id="divisions" className="divisions-wrap">
      <header className="section-intro-head">
        <p className="section-intro-eyebrow">Our Divisions</p>
        <h2 className="section-intro-title">Specialized tracks built around curiosity and craft.</h2>
      </header>
      <section ref={sectionRef} className="divisions" style={{ "--division-color": division.color } as CSSProperties}>
      <div className="division-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="division-copy">
          <p className="division-kicker">
            0{safeIndex + 1} / 0{divisionItems.length} · Division
          </p>
          <h2 key={`title-${safeIndex}`} className="division-name">{division.name}</h2>
          <p key={`text-${safeIndex}`} className="division-text">{division.text}</p>
          <div key={`tags-${safeIndex}`} className="division-tags" aria-label={`${division.name} focus areas`}>
            {division.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="division-tabs" role="tablist" aria-label="CSEC ASTU divisions">
            {divisionItems.map((item, index) => (
              <button
                key={item.name}
                type="button"
                aria-label={item.name}
                title={item.name}
                aria-pressed={safeIndex === index}
                style={{ "--division-dot": item.color } as CSSProperties}
                onClick={() => jumpToDivision(index)}
              />
            ))}
          </div>
          <p className="division-hint">Scroll or select a bar to explore divisions</p>
        </div>
      </div>
    </section>
    </div>
  );
}
