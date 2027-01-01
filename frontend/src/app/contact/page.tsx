import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Users } from "lucide-react";
import Navigation from "@/components/Navigation";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import styles from "@/components/Contact.module.css";

export const metadata: Metadata = {
  title: "Contact · CSEC ASTU",
  description:
    "Connect with CSEC ASTU for partnerships, competitions, workshops, or general inquiries.",
};

export default function ContactPage() {
  return (
    <main className={styles.page}>
      <Navigation />

      <section className={styles.mainSection}>
        <div className={styles.container}>
          <div className={styles.grid}>
            <div>
              <p className={styles.eyebrow}>Contact Us</p>
              <h1 className={styles.title}>
                Get in touch with <em>CSEC ASTU.</em>
              </h1>
              <p className={styles.lead}>
                Whether you want to partner on an event, support ETCPC, invite our community,
                or simply ask a question, we&apos;d love to hear from you.
              </p>

              <div className={styles.infoList}>
                <div className={styles.infoRow}>
                  <div className={styles.iconBox} aria-hidden="true">
                    <Mail size={18} strokeWidth={1.85} />
                  </div>
                  <div>
                    <p className={styles.infoLabel}>Email</p>
                    <a className={styles.infoValue} href="mailto:csec@astu.edu.et">
                      csec@astu.edu.et
                    </a>
                    <p className={styles.infoSub}>
                      Partnerships, sponsorships, and general inquiries.
                    </p>
                  </div>
                </div>

                <div className={styles.infoRow}>
                  <div className={styles.iconBox} aria-hidden="true">
                    <MapPin size={18} strokeWidth={1.85} />
                  </div>
                  <div>
                    <p className={styles.infoLabel}>Location</p>
                    <p className={styles.infoValue}>Adama Science and Technology University</p>
                    <p className={styles.infoSub}>Adama, Ethiopia</p>
                  </div>
                </div>

                <div className={styles.infoRow}>
                  <div className={styles.iconBox} aria-hidden="true">
                    <Users size={18} strokeWidth={1.85} />
                  </div>
                  <div>
                    <p className={styles.infoLabel}>Community</p>
                    <p className={styles.infoValue}>140+ active members · 500+ alumni</p>
                    <p className={styles.infoSub}>
                      Student-led divisions across software, data, security, and more.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.quickLinks}>
                <Link className={styles.quickLink} href="/about">
                  About <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <Link className={styles.quickLink} href="/gallery">
                  Gallery <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <Link className={styles.quickLink} href="/#divisions">
                  Divisions <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <Link className={styles.quickLink} href="/#timeline">
                  Timeline <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
