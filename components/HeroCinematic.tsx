import styles from "./HeroCinematic.module.css";

type HeroContent = {
  name: string;
  tagline: string;
  cta_label: string;
  location: string;
  eyebrow: string;
};

export function HeroCinematic({ hero }: { hero: HeroContent }) {
  const dotIndex = hero.name.lastIndexOf(".");
  const primaryName = dotIndex > -1 ? hero.name.slice(0, dotIndex) : hero.name;
  const hasDot = dotIndex > -1;

  return (
    <section id="top" className={styles.heroGrid}>
      <div className={`${styles.heroInner} page-width`}>
        <div className={`${styles.heroMeta} mono ${styles.fadeItem}`} style={{ animationDelay: "0ms" }}>
          <span>{hero.eyebrow}</span>
          <span>{hero.location}</span>
        </div>

        <div className={styles.heroCenter}>
          <h1 className={`${styles.heroName} ${styles.fadeItem}`} style={{ animationDelay: "60ms" }}>
            {primaryName}
            {hasDot && <span className={styles.accentCharacter}>.</span>}
          </h1>

          <p className={`${styles.heroTagline} ${styles.fadeItem}`} style={{ animationDelay: "120ms" }}>
            {hero.tagline}
          </p>

          <div className={`${styles.heroActions} ${styles.fadeItem}`} style={{ animationDelay: "180ms" }}>
            <a className={`${styles.primaryCta} mono`} href="#work">
              {hero.cta_label} <span aria-hidden="true">↓</span>
            </a>
            <a className={`${styles.secondaryCta} mono`} href="#contact">
              Start a conversation <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className={`${styles.heroFooterStrip} mono ${styles.fadeItem}`} style={{ animationDelay: "220ms" }}>
          <span>Risk &amp; Fraud</span>
          <i aria-hidden="true">·</i>
          <span>Predictive Operations</span>
          <i aria-hidden="true">·</i>
          <span>Workflow Automation</span>
          <i aria-hidden="true">·</i>
          <span>Data Architecture</span>
        </div>
      </div>
    </section>
  );
}
