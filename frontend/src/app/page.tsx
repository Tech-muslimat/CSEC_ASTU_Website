import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main>
      <Hero />
      <section id="record" className="content-section">
        <p className="eyebrow">Our record</p>
        <h2>Building, learning, and growing together.</h2>
        <div className="record-grid">
          <article><strong>12</strong><span>years of innovation</span></article>
          <article><strong>140+</strong><span>active members</span></article>
          <article><strong>500+</strong><span>community alumni</span></article>
        </div>
      </section>
      <section id="partner" className="content-section partner-section">
        <div>
          <p className="eyebrow">Partner with CSEC ASTU</p>
          <h2>Bring us your problem.</h2>
        </div>
        <a href="mailto:csec@astu.edu.et" className="partner-link">
          Start a conversation
        </a>
      </section>
    </main>
  );
}
