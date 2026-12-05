import { ContactActions } from "@/components/ContactActions";
import { HeroCinematic } from "@/components/HeroCinematic";
import { ScrollProgress } from "@/components/GlobalUX";
import { ProjectExplorer } from "@/components/ProjectExplorer";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkillMatrix } from "@/components/SkillMatrix";
import { TimelineExplorer } from "@/components/TimelineExplorer";
import { StructuredData } from "@/components/StructuredData";
import { getAbout, getContact, getHero, getMethod, getProjects, getSkills, getTimeline } from "@/lib/content";

export default function HomePage() {
  const hero = getHero();
  const about = getAbout();
  const projects = getProjects();
  const skills = getSkills();
  const timeline = getTimeline();
  const contact = getContact();
  const method = getMethod();

  return (
    <main className="site-shell">
      <StructuredData />
      <ScrollProgress />
      <SiteHeader />
      <HeroCinematic hero={hero} />

      <Reveal direction="up">
        <section id="about" className="section page-width about-layout">
          <p className="section-label mono">{about.eyebrow}</p>
          <div className="about-content">
            <h2 className="section-title">{about.heading}</h2>
            <p className="body-copy">{about.bio_text}</p>
            <ol className="values-list">
              {about.values.map((value, index) => (
                <li key={value}>
                  <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                  {value}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Reveal>

      <Reveal direction="up" threshold={0.05}>
        <ProjectExplorer projects={projects} />
      </Reveal>

      <Reveal direction="up">
        <section id="method" className="section method-section">
          <div className="page-width">
            <p className="section-label mono">{method.eyebrow}</p>
            <h2 className="section-title narrow-title">{method.heading}</h2>
            <div className="method-grid">
              {method.steps.map((step, index) => (
                <article key={step.title}>
                  <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal direction="up">
        <SkillMatrix content={skills} projects={projects} />
      </Reveal>

      <Reveal direction="up">
        <TimelineExplorer content={timeline} />
      </Reveal>

      <Reveal direction="up">
        <section id="contact" className="contact-section">
          <div className="page-width">
            <p className="section-label mono">{contact.eyebrow}</p>
            <h2>{contact.heading}</h2>
            <a className="contact-cta" href={`mailto:${contact.email}`}>
              {contact.cta_text} <span aria-hidden="true">↗</span>
            </a>
            <div className="contact-meta">
              <div>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <ContactActions email={contact.email} copyLabel={contact.copy_label} />
              </div>
              <div>
                {contact.social_links.map((social) => (
                  <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer">
                    {social.label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      <SiteFooter />
    </main>
  );
}
