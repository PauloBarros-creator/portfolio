const PROJECTS = [
  {
    name: 'Portfolio + URL Shortener',
    description:
      'Personal portfolio with built-in URL shortener on Azure Static Web Apps, Python Functions, and Table Storage. Provisioned with Terraform.',
    tags: ['Azure', 'React', 'Python', 'Terraform'],
    href: 'https://github.com/yourusername/portfolio',
  },
  // Add more projects here
]

export default function Home() {
  return (
    <>
      <nav>
        <div className="nav-inner">
          <span className="nav-brand">Paulo</span>
          <div className="nav-links">
            <a href="#projects">Projects</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </nav>

      <main>
        <section id="hero" className="hero">
          <h1>Hi, I'm Paulo.</h1>
          <p className="subtitle">Software Engineer</p>
          <p className="bio">
            I build scalable cloud solutions and modern web applications.
            Currently exploring Azure and infrastructure as code.
          </p>
          <div className="hero-btns">
            <a
              href="https://github.com/yourusername"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com/in/yourusername"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              LinkedIn
            </a>
            {/* Create the /go/cv short link via /admin after deploying */}
            <a href="/go/cv" className="btn btn-outline">
              Resume
            </a>
          </div>
        </section>

        <section id="projects">
          <h2 className="section-title">Projects</h2>
          <div className="projects-grid">
            {PROJECTS.map((p) => (
              <a
                key={p.name}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card"
              >
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="project-tags">
                  {p.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="about">
          <h2 className="section-title">About</h2>
          <p style={{ color: 'var(--muted)', maxWidth: '600px', lineHeight: 1.8, marginTop: '1.5rem' }}>
            Replace this with your bio. Talk about your background, what you're
            studying or working on, what you're passionate about, and where
            you're headed.
          </p>
        </section>

        <section id="contact">
          <h2 className="section-title">Contact</h2>
          <p style={{ color: 'var(--muted)', marginTop: '1.5rem' }}>
            Reach me at{' '}
            <a href="mailto:you@example.com" style={{ color: 'var(--accent)' }}>
              you@example.com
            </a>
          </p>
        </section>
      </main>

      <footer>
        <p>© {new Date().getFullYear()} Paulo</p>
      </footer>
    </>
  )
}
