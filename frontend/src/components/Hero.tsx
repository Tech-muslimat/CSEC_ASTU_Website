"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Scene = {
  name: string;
  caption: string;
  color: string;
  accent?: string;
  draw: (context: CanvasRenderingContext2D, logo: HTMLImageElement) => void;
};

type Dot = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  at: number;
  size: number;
  z: number;
  tz: number;
  k: number;
};

const scenes: Scene[] = [
  {
    name: "CSEC ASTU",
    caption: "Our student community",
    color: "#ffffff",
    accent: "#c6f432",
    draw: (context, logo) => {
      const width = 480;
      const height = width * (logo.naturalHeight / logo.naturalWidth);
      context.drawImage(logo, 60, 300 - height / 2, width, height);
    },
  },
  {
    name: "Community",
    caption: "A team that learns and builds together",
    color: "#3ddc84",
    draw: (context) => {
      [[125, 270, 0.8], [475, 270, 0.8], [300, 220, 1.2]].forEach(([x, y, scale]) => {
        context.beginPath();
        context.arc(x, y - 40 * scale, 52 * scale, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.roundRect(x - 75 * scale, y + 30 * scale, 150 * scale, 190 * scale, [75 * scale, 75 * scale, 12, 12]);
        context.fill();
      });
    },
  },
  {
    name: "Software",
    caption: "Apps and websites we build",
    color: "#4da3ff",
    draw: (context) => {
      context.beginPath();
      context.roundRect(110, 130, 380, 260, 20);
      context.stroke();
      context.beginPath();
      context.roundRect(55, 425, 490, 36, 18);
      context.fill();
      context.stroke(new Path2D("M235 205L175 260L235 315M365 205L425 260L365 315M325 190L275 330"));
    },
  },
  {
    name: "Data",
    caption: "Turning data into answers",
    color: "#b57bff",
    draw: (context) => {
      context.beginPath();
      context.ellipse(300, 130, 170, 60, 0, 0, Math.PI * 2);
      context.stroke();
      [250, 370, 470].forEach((y) => {
        context.beginPath();
        context.ellipse(300, y, 170, 60, 0, 0, Math.PI);
        context.stroke();
      });
      context.stroke(new Path2D("M130 130V470M470 130V470"));
    },
  },
  {
    name: "Security",
    caption: "Protecting systems",
    color: "#ff5c5c",
    draw: (context) => {
      context.stroke(new Path2D("M300 45L505 125L475 390Q430 500 300 555Q170 500 125 390L95 125Z"));
      context.beginPath();
      context.roundRect(215, 270, 170, 140, 20);
      context.fill();
      context.beginPath();
      context.arc(300, 270, 55, Math.PI, 0);
      context.stroke();
    },
  },
  {
    name: "Innovation",
    caption: "Turning ideas into working technology",
    color: "#ffd23f",
    draw: (context) => {
      context.beginPath();
      context.arc(300, 235, 145, 2.3, 0.84);
      context.stroke();
      context.stroke(new Path2D("M203 343Q245 380 245 430H355Q355 380 397 343M255 475H345M275 520H325M265 225L300 270L335 225M300 270V425M300 40V55M95 115L125 140M505 115L475 140"));
    },
  },
];

const stats = [
  ["12", "years of innovation"],
  ["140+", "active members"],
  ["500+", "community alumni"],
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const activeIndexRef = useRef(0);
  const autoRef = useRef(true);
  const showSceneRef = useRef<(index: number) => void>(() => undefined);
  const scheduleRef = useRef<() => void>(() => undefined);
  const [activeScene, setActiveScene] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const logo = logoRef.current;
    if (!hero || !canvas || !logo) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offscreen = document.createElement("canvas");
    offscreen.width = offscreen.height = 600;
    const offscreenContext = offscreen.getContext("2d", { willReadFrequently: true });
    if (!offscreenContext) return;

    const stage = hero.querySelector<HTMLElement>(".h-stage");
    const tabs = hero.querySelector<HTMLElement>(".h-tabs");
    if (!stage || !tabs) return;

    const dots: Dot[] = Array.from({ length: window.innerWidth < 800 ? 1500 : 2600 }, () => ({
      x: Math.random() * 600,
      y: Math.random() * 600,
      tx: 300,
      ty: 300,
      nx: 300,
      ny: 300,
      at: 0,
      size: 3 + Math.random() * 2.5,
      z: (Math.random() - 0.5) * 500,
      tz: (Math.random() - 0.5) * 80,
      k: 0.04 + Math.random() * 0.08,
    }));

    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let solidTimer: ReturnType<typeof setTimeout> | undefined;
    let visible = true;
    let started = false;
    let color = "#fff";
    let amplitude = 0;
    let tiltX = 0;
    let tiltY = 0;
    let mouseX = -999;
    let mouseY = -999;

    const resize = () => {
      const pixelSize = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!pixelSize) return;
      canvas.width = canvas.height = pixelSize;
      context.setTransform(pixelSize / 600, 0, 0, pixelSize / 600, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, 600, 600);
      const now = performance.now();
      context.globalCompositeOperation = "lighter";
      const index = activeIndexRef.current;
      amplitude += ((index === 0 || reducedMotion ? 0 : 1) - amplitude) * 0.04;
      const rotation = amplitude * (Math.sin(now / 1500) * 0.5 + tiltX);
      const verticalRotation = amplitude * tiltY;
      const cosRotation = Math.cos(rotation);
      const sinRotation = Math.sin(rotation);
      const cosVertical = Math.cos(verticalRotation);
      const sinVertical = Math.sin(verticalRotation);

      for (const dot of dots) {
        if (now >= dot.at) {
          dot.tx = dot.nx;
          dot.ty = dot.ny;
        }
        const dx = dot.x - mouseX;
        const dy = dot.y - mouseY;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 70) {
          dot.x += (dx / distance) * 8;
          dot.y += (dy / distance) * 8;
        }
        const ease = reducedMotion ? 1 : dot.k;
        dot.x += (dot.tx - dot.x) * ease;
        dot.y += (dot.ty - dot.y) * ease;
        dot.z += (dot.tz - dot.z) * ease;

        const x = dot.x - 300;
        const y = dot.y - 300;
        const rotatedX = x * cosRotation - dot.z * sinRotation;
        const rotatedZ = x * sinRotation + dot.z * cosRotation;
        const rotatedY = y * cosVertical - rotatedZ * sinVertical;
        const perspective = 800 / (800 + y * sinVertical + rotatedZ * cosVertical);
        const size = dot.size * perspective * perspective;
        context.globalAlpha = Math.max(0.25, Math.min(1, perspective * perspective - 0.15));
        context.beginPath();
        context.arc(300 + rotatedX * perspective, 300 + rotatedY * perspective, size / 2, 0, Math.PI * 2);
        context.fill();
      }

      frame = visible && !reducedMotion ? requestAnimationFrame(draw) : 0;
    };

    const schedule = () => {
      clearTimeout(timer);
      tabs.classList.remove("auto");
      void tabs.offsetWidth;
      tabs.classList.toggle("auto", autoRef.current && visible);
      if (autoRef.current && visible && !reducedMotion) {
        timer = setTimeout(() => show((activeIndexRef.current + 1) % scenes.length), 2800);
      }
    };
    scheduleRef.current = schedule;

    const show = (index: number) => {
      activeIndexRef.current = index;
      color = scenes[index].color;
      setActiveScene(index);
      clearTimeout(solidTimer);
      stage.classList.remove("solid");
      offscreenContext.clearRect(0, 0, 600, 600);
      offscreenContext.fillStyle = offscreenContext.strokeStyle = "#000";
      offscreenContext.lineWidth = 22;
      offscreenContext.lineCap = "round";
      offscreenContext.lineJoin = "round";
      scenes[index].draw(offscreenContext, logo);

      const data = offscreenContext.getImageData(0, 0, 600, 600).data;
      const points: Array<[number, number]> = [];
      for (let y = 0; y < 600; y += 4) {
        for (let x = 0; x < 600; x += 4) {
          if (data[(y * 600 + x) * 4 + 3] > 128) points.push([x, y]);
        }
      }
      points.sort(() => Math.random() - 0.5);
      dots.forEach((dot, dotIndex) => {
        if (!points.length) return;
        [dot.nx, dot.ny] = points[dotIndex % points.length];
        dot.at = reducedMotion ? 0 : performance.now() + dot.nx * 0.7;
      });
      hero.style.setProperty("--accent", scenes[index].accent || color);

      if (index === 0) solidTimer = setTimeout(() => stage.classList.add("solid"), reducedMotion ? 0 : 1200);
      if (reducedMotion) draw();
      schedule();
    };
    showSceneRef.current = show;

    const pointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      tiltX = (event.clientX / window.innerWidth - 0.5) * 0.7;
      tiltY = (event.clientY / window.innerHeight - 0.5) * 0.4;
      const rect = canvas.getBoundingClientRect();
      mouseX = ((event.clientX - rect.left) * 600) / rect.width;
      mouseY = ((event.clientY - rect.top) * 600) / rect.height;
    };
    const pointerLeave = () => {
      mouseX = mouseY = -999;
    };
    const pointerDown = (event: PointerEvent) => {
      if (reducedMotion) return;
      stage.classList.remove("solid");
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) * 600) / rect.width;
      const y = ((event.clientY - rect.top) * 600) / rect.height;
      for (const dot of dots) {
        const dx = dot.x - x;
        const dy = dot.y - y;
        const distance = Math.hypot(dx, dy) || 1;
        const push = Math.max(0, 220 - distance) * 0.7;
        dot.x += (dx / distance) * push;
        dot.y += (dy / distance) * push;
      }
      clearTimeout(solidTimer);
      if (activeIndexRef.current === 0) {
        solidTimer = setTimeout(() => stage.classList.add("solid"), 1500);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !reducedMotion) draw();
      schedule();
    });
    const resizeObserver = new ResizeObserver(resize);
    const start = () => {
      if (started) return;
      started = true;
      resize();
      show(0);
      observer.observe(hero);
      resizeObserver.observe(canvas);
      draw();
    };

    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerleave", pointerLeave);
    hero.addEventListener("pointermove", pointerMove);
    hero.addEventListener("pointerleave", pointerLeave);
    stage.addEventListener("pointerdown", pointerDown);
    if (logo.complete && logo.naturalWidth) start();
    else logo.addEventListener("load", start, { once: true });

    return () => {
      clearTimeout(timer);
      clearTimeout(solidTimer);
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerleave", pointerLeave);
      hero.removeEventListener("pointermove", pointerMove);
      hero.removeEventListener("pointerleave", pointerLeave);
      stage.removeEventListener("pointerdown", pointerDown);
      logo.removeEventListener("load", start);
      showSceneRef.current = () => undefined;
      scheduleRef.current = () => undefined;
    };
  }, []);

  const selectScene = (index: number) => {
    showSceneRef.current(index);
    const buttons = heroRef.current?.querySelectorAll<HTMLButtonElement>(".h-tabs button[data-scene]");
    buttons?.forEach((button, buttonIndex) => button.setAttribute("aria-pressed", String(buttonIndex === index)));
  };

  const toggleAuto = () => {
    const nextPaused = !isPaused;
    autoRef.current = !nextPaused;
    setIsPaused(nextPaused);
    scheduleRef.current();
    heroRef.current?.querySelector<HTMLElement>(".h-tabs")?.classList.toggle("auto", !nextPaused);
  };

  return (
    <section id="hero" ref={heroRef} className="hero">
      <div className="hero-copy">
        <p className="h-where">CSEC ASTU, Adama Science and Technology University</p>
        <h1>We turn ideas into <em>working technology.</em></h1>
        <p className="h-lead">A student community building software, data and security projects. Bring us your problem.</p>
        <div className="h-buttons">
          <a href="#partner">Work with us</a>
          <a href="#record">See our record</a>
        </div>
      </div>

      <div className="h-art">
        <div className="h-stage">
          <canvas ref={canvasRef} width={600} height={600} aria-hidden="true" />
          <img ref={logoRef} src="/csec-logo.png" alt="CSEC ASTU logo" />
        </div>
        <p className="h-cap">{scenes[activeScene].caption}</p>
        <div className="h-tabs" role="group" aria-label="Choose what the dots show">
          {scenes.map((scene, index) => (
            <button
              key={scene.name}
              type="button"
              data-scene
              aria-pressed={activeScene === index}
              style={{ "--c": scene.color } as CSSProperties}
              onClick={() => selectScene(index)}
            >
              {scene.name}
            </button>
          ))}
          <button type="button" onClick={toggleAuto}>{isPaused ? "Play" : "Pause"}</button>
        </div>
      </div>

      <div className="h-ticker" aria-label="CSEC ASTU community statistics">
        <div className="h-track">
          {[false, true].map((hidden) => (
            <ul className="h-stats" aria-hidden={hidden || undefined} key={String(hidden)}>
              {stats.map(([value, label]) => <li key={label}><strong>{value}</strong>{label}</li>)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
