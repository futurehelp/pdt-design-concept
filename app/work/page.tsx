import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work · PDT Partners Design Concept",
  description: "How PDT Partners builds, tests, and puts quantitative investing models to work.",
};

export default function Work() {
  return (
    <>
      <section className="work-intro" aria-labelledby="work-heading">
        <div className="wrap work-intro-grid">
          <div>
            <p className="eyebrow">Quantitative investing</p>
            <h1 id="work-heading">How PDT Partners works</h1>
            <p className="lede">An early pioneer in algorithmic trading, PDT uses mathematical models to spot market inefficiencies and anticipate how markets might move.</p>
          </div>
          <img src="/research-team.webp" width="1817" height="866" alt="" fetchPriority="high" />
        </div>
      </section>

      <div className="wrap work-topics">
        <section className="work-topic" aria-labelledby="models-title">
          <h2 id="models-title">From idea to live trading</h2>
          <p>Researchers explore an idea, test it against data, and ask colleagues to review it. They refine it through repeated experiments. Once a model holds up, teams work together to run it on automated systems that trade in electronic markets worldwide, day and night.</p>
        </section>
        <section className="work-topic" aria-labelledby="origins-title">
          <h2 id="origins-title">Where it started</h2>
          <p>In 1993, mathematician Pete Muller proposed using quantitative models to manage a Morgan Stanley portfolio. That effort became Process Driven Trading. In 2013, it spun out as PDT Partners.</p>
        </section>
        <section className="work-topic" aria-labelledby="freedom-title">
          <h2 id="freedom-title">Room to choose the question</h2>
          <p>People at PDT choose which problems to pursue, set their own goals, and take responsibility for the quality of their work. Curiosity and collaboration shape how new ideas are tested.</p>
        </section>
        <section className="work-topic" aria-labelledby="teams-title">
          <h2 id="teams-title">Three teams, one firm</h2>
          <p>PDT keeps its team to around 250 people across New York and London.</p>
          <dl className="work-teams">
            <div><dt>Research</dt><dd>Builds models and tests them against market data.</dd></div>
            <div><dt>Technology</dt><dd>Puts models into production and builds the infrastructure they run on.</dd></div>
            <div><dt>Business Operations</dt><dd>Helps the firm run reliably, efficiently, and ethically, and supports the people who work there.</dd></div>
          </dl>
        </section>
      </div>

      <div className="wrap work-resources">
        <a className="text-link" href="https://pdtpartners.com/work">Watch PDT’s work and history videos</a>
        <a className="text-link" href="/#signal-lab">Try the Signal Lab</a>
      </div>
    </>
  );
}
