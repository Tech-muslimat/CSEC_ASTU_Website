import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div>
            <Link className={styles.brand} href="/">
              <span className={styles.mark} aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <rect x="4" y="4" width="3" height="12" rx="1.5" fill="#fff" />
                  <path d="M12.5 4L16 4L10.5 16L7 16L12.5 4Z" fill="#0f7266" />
                </svg>
              </span>
              <span>CSEC ASTU</span>
            </Link>
            <p className={styles.tagline}>
              Turning passion for technology into real-world impact.
            </p>
          </div>

          <div>
            <h2 className={styles.colHeading}>Pages</h2>
            <ul className={styles.links}>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/gallery">Gallery</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className={styles.colHeading}>Connect</h2>
            <ul className={styles.links}>
              <li><a href="mailto:csec@astu.edu.et">csec@astu.edu.et</a></li>
              <li><span className={styles.mutedItem}>Adama Science and Technology University</span></li>
              <li><span className={styles.mutedItem}>Adama, Ethiopia</span></li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© CSEC ASTU · Student-led technology community</span>
          <span>Computer Science &amp; Engineering Club</span>
        </div>
      </div>
    </footer>
  );
}
