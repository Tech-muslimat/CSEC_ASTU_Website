import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import GalleryClient from "@/components/GalleryClient";
import Footer from "@/components/Footer";
import styles from "@/components/Gallery.module.css";

export const metadata: Metadata = {
  title: "Gallery · CSEC ASTU",
  description:
    "Explore moments from CSEC ASTU—workshops, competitions, collaborations, and the student community.",
};

export default function GalleryPage() {
  return (
    <main className={styles.page}>
      <Navigation />

      <section className={styles.hero}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>Club Gallery</p>
          <h1 className={styles.title}>
            Moments that define <em>CSEC ASTU.</em>
          </h1>
          <p className={styles.lead}>
            A curated look inside our peer learning sessions, specialized division workshops,
            programming contests, and the community building technology together.
          </p>
        </div>
      </section>

      <GalleryClient />
      <Footer />
    </main>
  );
}
