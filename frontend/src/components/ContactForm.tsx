"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import styles from "./Contact.module.css";

const TOPICS = [
  "Partnership / Sponsorship",
  "Joining CSEC ASTU",
  "ETCPC & Competitions",
  "Workshop / Speaker Request",
  "General Inquiry",
] as const;

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(`[${topic}] Message from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
    );
    window.location.href = `mailto:csec@astu.edu.et?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className={styles.formCard}>
        <div className={styles.successBox} role="status">
          <h2 className={styles.successTitle}>
            <CheckCircle2 size={20} aria-hidden="true" />
            Ready to send
          </h2>
          <p className={styles.successText}>
            Your email app should open with your message addressed to{" "}
            <strong>csec@astu.edu.et</strong>. If it didn&apos;t open automatically, you can
            email us directly.
          </p>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setSubmitted(false);
              setName("");
              setEmail("");
              setTopic(TOPICS[0]);
              setMessage("");
            }}
          >
            Write another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.formCard}>
      <h2 className={styles.formHeading}>Send us a message</h2>
      <p className={styles.formLead}>
        Share your idea, question, or collaboration request and we&apos;ll help you connect with
        the right team.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="contact-name">
              Full name
            </label>
            <input
              id="contact-name"
              className={styles.input}
              type="text"
              required
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="contact-email">
              Email address
            </label>
            <input
              id="contact-email"
              className={styles.input}
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-topic">
            Topic
          </label>
          <select
            id="contact-topic"
            className={styles.select}
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-message">
            Message
          </label>
          <textarea
            id="contact-message"
            className={styles.textarea}
            required
            placeholder="Tell us how we can collaborate or help..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>

        <div className={styles.submitRow}>
          <button type="submit" className={styles.submit}>
            Send message
            <Send size={16} aria-hidden="true" />
          </button>
          <p className={styles.helper}>Direct handoff to csec@astu.edu.et</p>
        </div>
      </form>
    </div>
  );
}
