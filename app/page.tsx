import { HeroGallery } from "./components/hero-gallery";
import SignalLab from "./components/signal-lab";
import { MotionLink, Reveal } from "./components/motion-details";

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="headline">
        <HeroGallery />
        <div className="wrap hero-copy">
          <h1 id="headline">Purpose-driven people.</h1>
          <p>An independent quantitative investment firm built around scientific research and collaboration.</p>
          <div className="hero-actions">
            <MotionLink className="button light" href="#work">Explore the work</MotionLink>
            <MotionLink className="button translucent" href="#signal-lab">Try the lab</MotionLink>
          </div>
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
          <p className="lede">PDT helped pioneer algorithmic trading in the 1990s. Its researchers build mathematical models to spot market inefficiencies and anticipate price moves.</p>
          <p className="work-note">Teams test ideas against data, refine them through experiments, and review each other’s work before putting models on automated systems that trade worldwide.</p>
          <div className="teams">
            <article className="team">
              <h3>Research</h3>
              <p>Build mathematical models and test them against market data.</p>
            </article>
            <article className="team">
              <h3>Technology</h3>
              <p>Put validated models into production and build the infrastructure behind automated trading.</p>
            </article>
            <article className="team">
              <h3>Business Operations</h3>
              <p>Support people and keep the firm running reliably, efficiently, and ethically.</p>
            </article>
          </div>
          <p className="work-note">PDT began in 1993 when mathematician Pete Muller proposed using quantitative models to manage a portfolio at Morgan Stanley. The firm became independent in 2013 and has about 250 people across New York and London.</p>
          <div className="work-links">
            <a className="text-link" href="https://pdtpartners.com/work">Read about PDT’s work and history</a>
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
            <p className="lede">People at PDT choose which questions to pursue and take responsibility for the quality of their work. Colleagues share feedback and test their assumptions together.</p>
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
    </>
  );
}
