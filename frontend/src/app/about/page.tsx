import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck, Trophy, Users } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About · CSEC ASTU",
  description:
    "Learn about CSEC ASTU—our mission, vision, core pillars, and specialized divisions shaping student engineers at ASTU.",
};

const STATS = [
  { value: "12", label: "Years of innovation" },
  { value: "140+", label: "Active members" },
  { value: "500+", label: "Community alumni" },
  { value: "7", label: "Specialized divisions" },
] as const;

const PILLARS = [
  {
    icon: Users,
    title: "Peer Learning",
    text: "Students learn side by side through study sessions, mentorship, and knowledge-sharing across every experience level.",
  },
  {
    icon: Code2,
    title: "Practical Projects",
    text: "Members turn classroom theory into real-world web, mobile, data, and security solutions built collaboratively.",
  },
  {
    icon: Trophy,
    title: "Competitions & ETCPC",
    text: "We host ETCPC, Ethiopia’s ICPC pathway contest, preparing students to compete and excel in programming contests and hackathons.",
  },
  {
    icon: ShieldCheck,
    title: "Leadership & Growth",
    text: "Beyond technical skills, members develop teamwork, communication, and community leadership that carry into their careers.",
  },
] as const;

const DIVISIONS = [
  {
    name: "Competitive Programming",
    color: "#1557b0",
    text: "Contests and training that lead to ETCPC and ICPC.",
  },
  {
    name: "Development",
    color: "#c94f08",
    text: "We design and ship web and mobile products.",
  },
  {
    name: "Data Science",
    color: "#7b35c4",
    text: "We turn data into models and answers.",
  },
  {
    name: "Cybersecurity",
    color: "#0b7d45",
    text: "We learn how systems break so we can defend them.",
  },
  {
    name: "Blockchain",
    color: "#a52fc9",
    text: "Web3 and fintech initiatives and exploration.",
  },
  {
    name: "Capacity Building",
    color: "#9a6700",
    text: "We take new members from basics to first projects.",
  },
  {
    name: "Social Media",
    color: "#c22f66",
    text: "We tell the club’s story and bring people in.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <Navigation />

      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            <div>
              <p className={styles.eyebrow}>About CSEC ASTU</p>
              <h1 className={styles.title}>
                A student community built to <em>learn, build, and lead.</em>
              </h1>
              <p className={styles.lead}>
                Turning passion for technology into real-world impact. CSEC ASTU brings together
                curious students to explore software, data, security, and problem-solving in a
                collaborative environment.
              </p>
            </div>
            <div className={styles.heroMedia}>
              <Image
                src="/timeline/05-continues.jpg"
                alt="CSEC ASTU student leaders and members together on campus"
                fill
                priority
                sizes="(max-width: 920px) 100vw, 520px"
                className={styles.heroImage}
              />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.statsBand} aria-label="CSEC ASTU highlights">
        <div className={styles.container}>
          <ul className={styles.stats}>
            {STATS.map((stat) => (
              <li key={stat.label} className={styles.statItem}>
                <strong className={styles.statValue}>{stat.value}</strong>
                <span className={styles.statLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.twoCol}>
            <article className={styles.editorialBlock}>
              <span className={styles.blockIndex}>01 · Mission</span>
              <h2 className={styles.blockTitle}>Empowering students through practice.</h2>
              <p className={styles.blockText}>
                To create an open, student-led space where members explore technology, share
                knowledge, sharpen problem-solving skills, and transform curiosity into
                practical solutions.
              </p>
            </article>

            <article className={styles.editorialBlock}>
              <span className={styles.blockIndex}>02 · Vision</span>
              <h2 className={styles.blockTitle}>Shaping the next generation of builders.</h2>
              <p className={styles.blockText}>
                To cultivate a lasting network of engineers, competitors, mentors, and
                innovators who elevate ASTU and contribute meaningfully to the wider
                technology ecosystem.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.container}>
          <header className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Core Pillars</p>
            <h2 className={styles.sectionHeading}>What we focus on</h2>
            <p className={styles.sectionLead}>
              Every initiative inside the club connects hands-on learning with community support.
            </p>
          </header>

          <div className={styles.pillarsGrid}>
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <article key={title} className={styles.pillar}>
                <div className={styles.iconBox} aria-hidden="true">
                  <Icon size={20} strokeWidth={1.85} />
                </div>
                <div>
                  <h3 className={styles.pillarTitle}>{title}</h3>
                  <p className={styles.pillarText}>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <header className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Structure</p>
            <h2 className={styles.sectionHeading}>Our divisions</h2>
            <p className={styles.sectionLead}>
              Specialized tracks help members dive deep into the areas that excite them most.
            </p>
          </header>

          <div className={styles.divisionsList}>
            {DIVISIONS.map((division, index) => (
              <article
                key={division.name}
                className={styles.divisionRow}
                style={{ "--div-color": division.color } as React.CSSProperties}
              >
                <span className={styles.divisionNum}>0{index + 1}</span>
                <div className={styles.divisionNameWrap}>
                  <span className={styles.divisionDot} aria-hidden="true" />
                  <h3 className={styles.divisionName}>{division.name}</h3>
                </div>
                <p className={styles.divisionText}>{division.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaBand}>
            <div>
              <h2 className={styles.ctaHeading}>Want to collaborate with CSEC ASTU?</h2>
              <p className={styles.ctaText}>
                Explore our journey, browse club moments, or reach out to partner with our
                student community.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <Link className={styles.btnPrimary} href="/contact">
                Get in touch
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className={styles.btnSecondary} href="/gallery">
                View Gallery
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
