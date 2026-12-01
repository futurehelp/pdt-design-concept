import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work · PDT Partners Design Concept",
  description: "How PDT Partners builds, tests, and puts quantitative investing models to work.",
};

const topics = [
  { id: "purpose", title: "Purpose and Performance" },
  { id: "origins", title: "Origin Story" },
  { id: "freedom", title: "Intellectual Freedom" },
  { id: "details", title: "Details" },
  { id: "organization", title: "Organization" },
] as const;

export default function Work() {
  return (
    <div className="work-page">
      <div className="wrap work-reading">
        <aside className="work-intro">
          <h1>The Science of <span>Quantitative Investing</span></h1>
          <p>Ask questions. Test ideas. Keep refining.</p>
          <nav className="work-index" aria-label="Work topics">
            <ul>
              {topics.map(({ id, title }) => (
                <li key={id}><a href={`#${id}`}>{title}</a></li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="work-topics">
          <section id="purpose" className="work-topic" aria-labelledby="purpose-title">
            <h2 id="purpose-title">Purpose and Performance</h2>
            <p>PDT helped pioneer algorithmic trading in the 1990s. Its researchers build mathematical models to spot market inefficiencies and anticipate price moves. Once a model holds up to testing, teams put it to work on automated systems that trade on electronic markets worldwide, day and night.</p>
          </section>
          <section id="origins" className="work-topic" aria-labelledby="origins-title">
            <h2 id="origins-title">Origin Story</h2>
            <p>In 1993, mathematician Pete Muller proposed using quantitative models to manage a Morgan Stanley portfolio. That effort became Process Driven Trading. In 2013, it spun out as PDT Partners.</p>
          </section>
          <section id="freedom" className="work-topic" aria-labelledby="freedom-title">
            <h2 id="freedom-title">Intellectual Freedom</h2>
            <p>People at PDT choose which questions to pursue, set their own goals, and take responsibility for the quality of their work. The firm values curiosity and a supportive culture.</p>
          </section>
          <section id="details" className="work-topic" aria-labelledby="details-title">
            <h2 id="details-title">Details</h2>
            <p>Researchers explore an idea, test it against data, and ask colleagues to review it. They refine it through repeated experiments before putting it into production.</p>
          </section>
          <section id="organization" className="work-topic" aria-labelledby="organization-title">
            <h2 id="organization-title">Organization</h2>
            <p>About 250 people work across PDT’s New York and London offices. Research builds models. Technology puts them into production and builds the infrastructure they run on. Business Operations keeps the firm running reliably, efficiently, and ethically, and supports its people.</p>
          </section>

          <div className="work-resources">
            <a className="text-link" href="https://pdtpartners.com/work">Watch PDT’s work and history videos</a>
            <a className="text-link" href="/#signal-lab">Try the Signal Lab</a>
          </div>
        </div>
      </div>
    </div>
  );
}
