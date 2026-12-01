import SignalLab from "./components/signal-lab";
import { MotionLink, Reveal } from "./components/motion-details";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <div className="concept">
        <div className="wrap">
          <span className="concept-note">Independent design concept by Drew</span>
          <a href="https://pdtpartners.com/">Official PDT website</a>
        </div>
      </div>

      <header className="masthead">
        <div className="wrap">
          <a className="wordmark" href="#top">PDT Partners</a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#culture">Culture</a>
            <a href="#careers">Careers</a>
            <a href="https://pdtpartners.com/contact">Contact</a>
            <a className="investor" href="https://investors.pdtpartners.com/" aria-label="Investor Login on the official PDT website">Investor Login</a>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="headline">
          <img className="hero-image" src="/people.webp" width="1816" height="866" alt="" fetchPriority="high" />
          <div className="wrap hero-copy">
            <h1 id="headline">Purpose-driven people.</h1>
            <p>An independent quantitative investment firm built around scientific research and collaboration.</p>
            <MotionLink className="button light" href="#work">Explore the work</MotionLink>
          </div>
        </section>

        <div className="facts-band">
          <dl className="wrap facts">
            <div><dt>Origins</dt><dd>1993</dd></div>
            <div><dt>Independent since</dt><dd>2013</dd></div>
            <div><dt>Offices</dt><dd>New York · London</dd></div>
          </dl>
        </div>

        <section id="work" className="section" aria-labelledby="work-title">
          <div className="wrap">
            <p className="eyebrow">Work</p>
            <h2 id="work-title">The science of quantitative investing</h2>
            <p className="lede">PDT develops quantitative models to identify market inefficiencies and deploys validated models on automated trading systems.</p>
            <div className="teams">
              <article className="team">
                <h3>Research</h3>
                <p>Build mathematical models and test them against market data.</p>
              </article>
              <article className="team">
                <h3>Technology</h3>
                <p>Bring validated models into production and build the systems they run on.</p>
              </article>
              <article className="team">
                <h3>Business Operations</h3>
                <p>Support the people and processes that keep the firm operating reliably.</p>
              </article>
            </div>
            <div className="work-links">
              <a className="text-link" href="https://pdtpartners.com/work">More about PDT’s work</a>
              <a className="text-link" href="#signal-lab">Try the Signal Lab</a>
            </div>
          </div>
        </section>

        <section id="signal-lab" className="demo-section" aria-label="Interactive signal demonstration">
          <div className="wrap">
            <SignalLab />
          </div>
        </section>

        <section id="culture" className="section culture" aria-labelledby="culture-title">
          <Reveal className="wrap culture-layout">
            <figure className="culture-art"><img src="/collaboration.webp" width="1344" height="896" alt="" loading="lazy" decoding="async" /></figure>
            <div>
              <p className="eyebrow">Culture</p>
              <h2 id="culture-title">Room to ask better questions</h2>
              <p className="lede">PDT gives people room to pursue ideas, share feedback, and test their assumptions with colleagues.</p>
              <a className="text-link" href="https://pdtpartners.com/culture">More about life at PDT</a>
            </div>
          </Reveal>
        </section>

        <section id="careers" className="section" aria-labelledby="careers-title">
          <div className="wrap careers-panel">
            <div>
              <p className="eyebrow">Careers</p>
              <h2 id="careers-title">Work at PDT Partners</h2>
              <p className="lede">Explore open roles in New York and London on PDT’s official job board.</p>
            </div>
            <MotionLink className="button outline" href="https://job-boards.greenhouse.io/pdtpartners">Browse open roles</MotionLink>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-layout">
          <div className="footer-about">
            <a className="wordmark" href="#top">PDT Partners</a>
            <p className="credit">Independent design concept by Drew. Illustrative photography.</p>
          </div>
          <nav className="footer-links" aria-label="Official PDT resources">
            <a href="https://pdtpartners.com/puzzle-answers">Puzzle Answers</a>
            <a href="https://pdtpartners.com/legal-notices">Privacy &amp; Legal Notices</a>
            <a href="https://pdtpartners.com/fraud-and-impersonations-warning">Fraud and Impersonation Warning</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
