"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type TimelineEntry = {
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  tag: string;
};

const timeline: TimelineEntry[] = [
  {
    kicker: "01 / 05 · Foundation",
    title: "A student club with a clear purpose.",
    subtitle: "Learn together. Build together. Move ASTU forward.",
    body: "CSEC ASTU begins with students coming together around computer science and engineering, creating a place where curiosity can become practical work.",
    tag: "Student-led",
  },
  {
    kicker: "02 / 05 · Community",
    title: "A culture of learning takes shape.",
    subtitle: "Every member has a path from first question to first project.",
    body: "The club grows through peer learning, mentorship and shared practice. New members find a community that makes it easier to start, keep going and help someone else next.",
    tag: "Learn by doing",
  },
  {
    kicker: "03 / 05 · ETCPC",
    title: "ASTU connects to the wider pathway.",
    subtitle: "Hosting ETCPC brings competitive programming closer to home.",
    body: "CSEC ASTU hosts ETCPC, Ethiopia’s ICPC pathway contest, giving students a place to test their skills, meet ambitious peers and take the next step.",
    tag: "ETCPC",
  },
  {
    kicker: "04 / 05 · Recognition",
    title: "Members turn practice into results.",
    subtitle: "The work starts showing up beyond the club.",
    body: "CSEC ASTU members go on to become ICPC finalists and hackathon winners, carrying the habits, confidence and collaboration built inside the community.",
    tag: "Compete and grow",
  },
  {
    kicker: "05 / 05 · Today",
    title: "Twelve years of progress, still moving.",
    subtitle: "140+ active members. 500+ people connected over the years.",
    body: "Today, CSEC ASTU is a growing network of builders, competitors, mentors and alumni—continuing to improve one project, one contest and one member at a time.",
    tag: "The next chapter",
  },
];

export default function Timeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [compact, setCompact] = useState(false);
  const activeIndex = Math.min(timeline.length - 1, Math.floor(progress * timeline.length));

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const update = () => {
      const maxScroll = section.offsetHeight - window.innerHeight;
      const nextProgress = maxScroll > 0
        ? Math.max(0, Math.min(1, (window.scrollY - section.offsetTop) / maxScroll))
        : 0;
      setProgress(nextProgress);
    };

    const resize = () => setCompact(window.innerWidth < 900);
    resize();
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const jumpToStep = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const step = (section.offsetHeight - window.innerHeight) / timeline.length;
    window.scrollTo({ top: section.offsetTop + step * (index + 0.5), behavior: "smooth" });
  };

  return (
    <section id="timeline" ref={sectionRef} className="timeline-track">
      <div className="timeline-view">
        <div className="timeline-dial" aria-hidden="true">
          <div className="timeline-orbit" />
          <div className="timeline-ticks" />
          {timeline.map((entry, index) => {
            const distance = index - progress * (timeline.length - 1);
            const scale = Math.max(.58, 1 - Math.min(Math.abs(distance), 2) * .18);
            const opacity = Math.max(.15, 1 - Math.min(Math.abs(distance), 2) * .42);
            const transform = compact
              ? `translate(calc(-50% + ${distance * 112}px), -50%) scale(${scale})`
              : `translate(-50%, -50%) rotate(${distance * 28 - 90}deg) translateY(-238px) rotate(${-distance * 28 + 90}deg) scale(${scale})`;
            return (
              <div
                className={`timeline-number${activeIndex === index ? " is-active" : ""}`}
                key={entry.kicker}
                style={{ transform, opacity } as CSSProperties}
              >
                <b>0{index + 1}</b>
                <small>{entry.kicker.split("·")[1]}</small>
              </div>
            );
          })}
        </div>

        <div className="timeline-main">
          {timeline.map((entry, index) => (
            <article className={`timeline-panel${activeIndex === index ? " is-active" : ""}`} key={entry.kicker} aria-hidden={activeIndex !== index}>
              <p className="timeline-kicker">{entry.kicker}</p>
              <h2>{entry.title}</h2>
              <p className="timeline-subtitle">{entry.subtitle}</p>
              <div className="timeline-body">
                <div className="timeline-card">
                  <span className="timeline-tag">{entry.tag}</span>
                  <p>{entry.body}</p>
                </div>
              </div>
            </article>
          ))}

          <div className="timeline-bars" aria-label="CSEC ASTU timeline steps">
            {timeline.map((entry, index) => (
              <button
                key={entry.kicker}
                type="button"
                className={index === activeIndex ? "is-active" : index < activeIndex ? "is-done" : ""}
                aria-label={`Go to ${entry.kicker}`}
                aria-current={index === activeIndex ? "step" : undefined}
                onClick={() => jumpToStep(index)}
              >
                0{index + 1} {entry.kicker.split("·")[1]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
