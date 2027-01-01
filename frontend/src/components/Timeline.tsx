"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Timeline.module.css";

const STEP_NAMES = ["Read", "Split", "Write", "Run", "Finish"] as const;

const WIDTH_OPTIONS = [724, 560, 300] as const;

const SPLIT_LAYERS = [
  { name: "Header", lines: 36, dark: false },
  { name: "Hero", lines: 96, dark: false },
  { name: "Features", lines: 124, dark: false },
  { name: "Specimen", lines: 152, dark: true },
  { name: "Footer", lines: 48, dark: true },
] as const;

const CODE_SOURCES = {
  "Hero.tsx": `import { LinkForm } from "./LinkForm";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6">
      <h1 className="text-[64px] font-bold">
        Turn any page into code
      </h1>
      <LinkForm />
    </section>
  );
}`,
  "page.tsx": `import { Hero } from "@/components/Hero/Hero";

export default function Page() {
  return <Hero />;
}`,
  "TOUR.md": `# Tour

1. app/ holds the routes.
2. components/ holds one folder per section.
3. public/ holds images and fonts.`,
} as const;

type CodeFile = keyof typeof CODE_SOURCES;

const CHECK_ROUTES = [
  "/",
  "/explore",
  "/styles",
  "/tools",
  "/learn",
  "/pricing",
  "/about",
];

function formatNumbered(source: string) {
  return source
    .split("\n")
    .map((line, i) => `${String(i + 1).padStart(2)}   ${line}`)
    .join("\n");
}

export default function Timeline() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ticksRef = useRef<SVGCircleElement>(null);
  const numRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(false);

  // Interactive panel state
  const [shotWidth, setShotWidth] = useState<number>(560);
  const [hotLayer, setHotLayer] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<CodeFile>("Hero.tsx");
  const [headline, setHeadline] = useState("Turn any page into code");
  const [copyLabel, setCopyLabel] = useState("Copy");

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
        const k = Math.min(window.innerWidth / 1900, window.innerHeight / 720);
        stage.style.transform = `translate(0,${(window.innerHeight - 720 * k) / 2}px) scale(${k})`;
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("claude\nbuild it\nnpm run check");
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select to copy");
    }
  };

  return (
    <section
      id="timeline"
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
            {STEP_NAMES.map((name, i) => (
              <div
                key={name}
                className={styles.num}
                ref={(el) => {
                  numRefs.current[i] = el;
                }}
              >
                0{i + 1}
                <small>{name}</small>
              </div>
            ))}
          </div>

          <div className={styles.main}>
            {/* 01 Read */}
            <section
              className={`${styles.panel}${active === 0 ? ` ${styles.panelOn}` : ""}`}
              aria-hidden={active !== 0}
            >
              <div className={`${styles.kick} ${styles.mono}`}>01 / 05 · Read</div>
              <h2 className={styles.title}>Drop in a URL.</h2>
              <p className={styles.sub}>One public page, or the full site.</p>
              <div className={styles.tags}>
                <span className={styles.tag}>Phone, tablet, desktop</span>
                <span className={styles.tag}>Single page or all pages</span>
              </div>
              <div className={styles.body}>
                <div className={`${styles.seg} ${styles.mono}`}>
                  {WIDTH_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={shotWidth === w ? styles.segOn : undefined}
                      onClick={() => setShotWidth(w)}
                    >
                      {w === 724 ? "1440px" : w === 560 ? "1024px" : "390px"}
                    </button>
                  ))}
                </div>
                <span className={`${styles.live} ${styles.mono}`}>Reading · live</span>
                <div className={styles.canvas}>
                  <div className={styles.shot} style={{ width: `${shotWidth}px` }}>
                    <div className={styles.mini}>
                      <nav>
                        <span>◩ tracer</span>
                        <span>＋ Create</span>
                      </nav>
                      <p>SAMPLE PAGE</p>
                      <h3>
                        Turn any page
                        <br />
                        into tidy<em>starter code.</em>
                      </h3>
                    </div>
                  </div>
                  <span className={`${styles.chip} ${styles.mono}`} style={{ top: "44%" }}>
                    h1 · 44/48 · 800
                  </span>
                  <span
                    className={`${styles.chip} ${styles.mono}`}
                    style={{ top: "61%", animationDelay: "-1s" }}
                  >
                    gap 20
                  </span>
                  <span
                    className={`${styles.chip} ${styles.mono}`}
                    style={{ top: "78%", animationDelay: "-2s" }}
                  >
                    2 columns
                  </span>
                </div>
              </div>
            </section>

            {/* 02 Split */}
            <section
              className={`${styles.panel}${active === 1 ? ` ${styles.panelOn}` : ""}`}
              aria-hidden={active !== 1}
            >
              <div className={`${styles.kick} ${styles.mono}`}>02 / 05 · Split</div>
              <h2 className={styles.title}>Tidy components you can change.</h2>
              <p className={styles.sub}>Each section gets its own file.</p>
              <div className={styles.tags}>
                <span className={styles.tag}>Next.js</span>
                <span className={styles.tag}>Tailwind</span>
              </div>
              <div className={styles.body}>
                <div className={`${styles.iso} ${styles.card}`}>
                  {SPLIT_LAYERS.map((layer, i) => (
                    <div
                      key={layer.name}
                      className={`${styles.layer}${layer.dark ? ` ${styles.layerDark}` : ""}${hotLayer === i ? ` ${styles.layerHot}` : ""}`}
                      style={{ top: `${20 + i * 58}px`, zIndex: 5 - i }}
                    >
                      <b>{layer.name}</b>
                      <i />
                      <i style={{ width: "45%" }} />
                    </div>
                  ))}
                </div>
                <div className={`${styles.files} ${styles.mono}`}>
                  <div>▱ components/</div>
                  {SPLIT_LAYERS.map((layer, i) => (
                    <button
                      key={layer.name}
                      type="button"
                      onMouseEnter={() => setHotLayer(i)}
                      onFocus={() => setHotLayer(i)}
                      onClick={() => setHotLayer(i)}
                    >
                      <span>
                        {layer.name}/{layer.name}.tsx
                      </span>
                      <span>{layer.lines} lines</span>
                    </button>
                  ))}
                  <p>Point at a file to see its part of the page.</p>
                </div>
              </div>
            </section>

            {/* 03 Write */}
            <section
              className={`${styles.panel}${active === 2 ? ` ${styles.panelOn}` : ""}`}
              aria-hidden={active !== 2}
            >
              <div className={`${styles.kick} ${styles.mono}`}>03 / 05 · Write</div>
              <h2 className={styles.title}>Code that makes sense.</h2>
              <p className={styles.sub}>Plus notes on how the page fits together.</p>
              <div className={styles.tags}>
                <span className={styles.tag}>TOUR.md</span>
                <span className={styles.tag}>CLAUDE.md</span>
              </div>
              <div className={`${styles.body} ${styles.card}`}>
                <div className={`${styles.bar} ${styles.mono}`}>
                  <i />
                  <i />
                  <i />
                  <span>tracer-site/</span>
                  <span className={styles.barRight}>read only</span>
                </div>
                <div className={`${styles.tree} ${styles.mono}`}>
                  {["app/", "components/", "public/"].map((dir) => (
                    <div key={dir} className={styles.treeDir}>
                      ▱ {dir}
                    </div>
                  ))}
                  {(Object.keys(CODE_SOURCES) as CodeFile[]).map((file) => (
                    <button
                      key={file}
                      type="button"
                      className={selectedFile === file ? styles.treeOn : undefined}
                      onClick={() => setSelectedFile(file)}
                    >
                      {file}
                    </button>
                  ))}
                </div>
                <pre className={styles.code}>
                  {formatNumbered(CODE_SOURCES[selectedFile])}
                </pre>
              </div>
            </section>

            {/* 04 Run */}
            <section
              className={`${styles.panel}${active === 3 ? ` ${styles.panelOn}` : ""}`}
              aria-hidden={active !== 3}
            >
              <div className={`${styles.kick} ${styles.mono}`}>04 / 05 · Run</div>
              <h2 className={styles.title}>Try it in the browser.</h2>
              <p className={styles.sub}>Edit the headline and watch the preview change.</p>
              <div className={styles.tags}>
                <span className={styles.tag}>Demo sandbox</span>
                <span className={styles.tag}>Nothing to install</span>
              </div>
              <div className={`${styles.body} ${styles.card}`}>
                <div className={`${styles.bar} ${styles.mono}`}>
                  <i />
                  <i />
                  <i />
                  <span>tracer-site · sandbox</span>
                  <span className={`${styles.barRight} ${styles.tag}`}>Live</span>
                </div>
                <div className={styles.half}>
                  <pre>
                    {`<section className="pt-20">\n  <h1>\n    `}
                    <input
                      className={styles.edit}
                      aria-label="Headline"
                      value={headline}
                      maxLength={60}
                      onChange={(e) => setHeadline(e.target.value)}
                    />
                    {`\n  </h1>\n  <LinkForm />\n</section>`}
                  </pre>
                </div>
                <div className={styles.half}>
                  <p className={styles.mono} style={{ color: "var(--mut)", marginBottom: "24px" }}>
                    ▭ localhost:3000
                  </p>
                  <h3 className={styles.out}>{headline}</h3>
                </div>
              </div>
            </section>

            {/* 05 Finish */}
            <section
              className={`${styles.panel}${active === 4 ? ` ${styles.panelOn}` : ""}`}
              aria-hidden={active !== 4}
            >
              <div className={`${styles.kick} ${styles.mono}`}>05 / 05 · Finish</div>
              <h2 className={styles.title}>Finish it with Claude Code.</h2>
              <p className={styles.sub}>Unzip, open the folder, say “build it”.</p>
              <div className={styles.tags}>
                <span className={styles.tag}>One zip</span>
                <span className={styles.tag}>Sample output</span>
              </div>
              <div className={styles.body}>
                <div className={`${styles.zip} ${styles.card}`}>
                  <div className={styles.ico}>⤓</div>
                  <b className={styles.mono} style={{ fontSize: "20px" }}>
                    tracer-site.zip
                  </b>
                  <p style={{ color: "var(--mut)", marginTop: "8px" }}>
                    4.6 MB · 14 pages · Next.js and Tailwind
                  </p>
                  <ul>
                    <li>Ready to download when the build ends</li>
                    <li>Every page checked at three widths</li>
                    <li>Notes included for your coding agent</li>
                  </ul>
                </div>
                <div className={`${styles.term} ${styles.card}`}>
                  <div className={`${styles.bar} ${styles.mono}`}>
                    <i />
                    <i />
                    <i />
                    <span>~/tracer-site</span>
                    <button
                      type="button"
                      className={`${styles.barRight} ${styles.tag}`}
                      onClick={handleCopy}
                    >
                      {copyLabel}
                    </button>
                  </div>
                  <pre>
                    <b>$</b> claude{"\n"}
                    &gt; build it{"\n"}
                    <b>$</b> npm run check{"\n"}
                    {CHECK_ROUTES.map((route) => (
                      <span key={route}>
                        <b>✓</b>
                        {`  ${route.padEnd(12)}390 · 1024 · 1440\n`}
                      </span>
                    ))}
                  </pre>
                </div>
              </div>
            </section>

            <div className={`${styles.bars} ${styles.mono}`}>
              {STEP_NAMES.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  className={
                    i === active ? styles.barOn : i < active ? styles.barDone : undefined
                  }
                  aria-current={i === active ? true : undefined}
                  onClick={() => jumpToStep(i)}
                >
                  0{i + 1} {name}
                </button>
              ))}
            </div>
            <span className={styles.note}>Demo with sample content</span>
          </div>
        </div>
      </div>
    </section>
  );
}
