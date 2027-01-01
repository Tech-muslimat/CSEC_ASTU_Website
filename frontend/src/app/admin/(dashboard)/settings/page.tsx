"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Globe, Home, Mail, RotateCcw, Save, Share2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { WebsiteSettings } from "@/types/cms";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/ToastContext";
import styles from "@/components/admin/admin.module.css";

type TabId = "general" | "homepage" | "contact" | "social";

const TABS: Array<{ id: TabId; label: string; icon: typeof Globe }> = [
  { id: "general", label: "General", icon: Globe },
  { id: "homepage", label: "Homepage", icon: Home },
  { id: "contact", label: "Contact & Footer", icon: Mail },
  { id: "social", label: "Social Links", icon: Share2 },
];

export default function AdminSettingsPage() {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [savedSnapshot, setSavedSnapshot] = useState<WebsiteSettings | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ settings: WebsiteSettings }>("/api/admin/settings")
      .then((res) => {
        if (!active) return;
        setSettings(res.settings);
        setSavedSnapshot(res.settings);
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load settings.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const isDirty =
    settings !== null &&
    savedSnapshot !== null &&
    JSON.stringify(settings) !== JSON.stringify(savedSnapshot);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ settings: WebsiteSettings }>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      setSettings(res.settings);
      setSavedSnapshot(res.settings);
      notify("Website settings saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (savedSnapshot) {
      setSettings(savedSnapshot);
      notify("Reverted unsaved changes.", "info");
    }
  };

  if (loading) {
    return (
      <div className={styles.empty}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className={`${styles.authAlert} ${styles.authAlertError}`}>
        Could not load settings.
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSave(e)}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Website Settings</h2>
          <p className={styles.pageSub}>
            Manage branding, homepage copy, contact details, and social profiles.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isDirty && (
            <span className={`${styles.badge} ${styles.badgeDraft}`}>Unsaved changes</span>
          )}
          <button
            type="submit"
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={saving || !isDirty}
          >
            <Save size={15} />
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className={styles.settingsTabs} role="tablist" aria-label="Settings sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`${styles.settingsTab}${activeTab === id ? ` ${styles.settingsTabActive}` : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === "general" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div className={styles.settingsSectionMeta}>
              <div className={styles.settingsSectionIcon} aria-hidden="true">
                <Globe size={17} />
              </div>
              <div>
                <h3 className={styles.panelTitle}>Branding &amp; General</h3>
                <p className={styles.settingsSectionSub}>
                  Site identity, metadata description, and logo asset.
                </p>
              </div>
            </div>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Website Title</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.siteTitle}
                  onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
                />
                <span className={styles.fieldHint}>Displayed in browser tabs and navigation.</span>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Contact Email</label>
                <input
                  type="email"
                  className={styles.input}
                  value={settings.contactEmail}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                />
                <span className={styles.fieldHint}>Used on the Contact page and footer.</span>
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>Website Description</label>
                <textarea
                  className={styles.textarea}
                  style={{ minHeight: 80 }}
                  value={settings.siteDescription}
                  onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                />
                <span className={styles.fieldHint}>Short summary for search engines and link previews.</span>
              </div>
              <div className={styles.fieldFull}>
                <ImageUpload
                  label="Logo Asset"
                  value={settings.logoUrl}
                  onChange={(logoUrl) => setSettings({ ...settings, logoUrl })}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "homepage" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div className={styles.settingsSectionMeta}>
              <div className={styles.settingsSectionIcon} aria-hidden="true">
                <Home size={17} />
              </div>
              <div>
                <h3 className={styles.panelTitle}>Homepage Featured Content</h3>
                <p className={styles.settingsSectionSub}>
                  Control the hero headline, subtitle, and optional banner announcement.
                </p>
              </div>
            </div>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.formGrid}>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>Hero Headline</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.heroHeadline}
                  onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                />
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>Hero Subtitle</label>
                <textarea
                  className={styles.textarea}
                  style={{ minHeight: 76 }}
                  value={settings.heroSubtitle}
                  onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                />
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>Featured Announcement (optional)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.featuredAnnouncement}
                  onChange={(e) =>
                    setSettings({ ...settings, featuredAnnouncement: e.target.value })
                  }
                  placeholder="e.g. ETCPC registration is now open"
                />
                <span className={styles.fieldHint}>Leave blank to hide the announcement.</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "contact" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div className={styles.settingsSectionMeta}>
              <div className={styles.settingsSectionIcon} aria-hidden="true">
                <Mail size={17} />
              </div>
              <div>
                <h3 className={styles.panelTitle}>Contact &amp; Footer</h3>
                <p className={styles.settingsSectionSub}>
                  Campus address and footer copy displayed across public pages.
                </p>
              </div>
            </div>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Location</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.contactLocation}
                  onChange={(e) => setSettings({ ...settings, contactLocation: e.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>City / Country</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.contactCity}
                  onChange={(e) => setSettings({ ...settings, contactCity: e.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Footer Copyright Text</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.footerText}
                  onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Footer Subtext</label>
                <input
                  type="text"
                  className={styles.input}
                  value={settings.footerSubtext}
                  onChange={(e) => setSettings({ ...settings, footerSubtext: e.target.value })}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "social" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div className={styles.settingsSectionMeta}>
              <div className={styles.settingsSectionIcon} aria-hidden="true">
                <Share2 size={17} />
              </div>
              <div>
                <h3 className={styles.panelTitle}>Social Media Links</h3>
                <p className={styles.settingsSectionSub}>
                  Add full URLs starting with https:// for each active club profile.
                </p>
              </div>
            </div>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.formGrid}>
              {(["github", "linkedin", "telegram", "instagram", "x"] as const).map((key) => (
                <div key={key} className={styles.field}>
                  <label className={styles.label} style={{ textTransform: "capitalize" }}>
                    {key === "x" ? "X (Twitter)" : key}
                  </label>
                  <input
                    type="url"
                    className={styles.input}
                    placeholder="https://..."
                    value={settings.socialLinks[key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        socialLinks: { ...settings.socialLinks, [key]: e.target.value },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={styles.settingsFooterBar}>
        <span className={styles.fieldHint}>
          {isDirty ? "You have unsaved changes." : "All settings are up to date."}
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          {isDirty && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              disabled={saving}
              onClick={handleDiscard}
            >
              <RotateCcw size={14} />
              Discard
            </button>
          )}
          <button
            type="submit"
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={saving || !isDirty}
          >
            <Save size={15} />
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
