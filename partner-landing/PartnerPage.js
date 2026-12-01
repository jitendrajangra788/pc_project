import {
  MAIL,
  PHONE,
  PLAY_STORE,
  PROVIDER_WA,
  reviews,
  services,
  WA,
  WEBSITE
} from "./data";
import ServicesRail from "./ServicesRail";

export default function PartnerPage() {
  return (
    <>
      <header className="pl-header">
        <div className="pl-wrap pl-header-row">
          <a className="pl-logo" href="/">
            <img src="/images/logo.jpg" alt="" />
            <span>
              <strong>SKYPC</strong>
              <small>Jaipur</small>
            </span>
          </a>
          <nav className="pl-nav" aria-label="Primary">
            <a href="#services">Services</a>
            <a href="#about">About</a>
            <a href="#provider">Providers</a>
          </nav>
          <div className="pl-header-actions">
            <a className="pl-link" href={`tel:${PHONE}`}>
              {PHONE}
            </a>
            <a className="pl-icon-btn" href={`tel:${PHONE}`} aria-label="Call SKYPC">
              Call
            </a>
            <a className="pl-btn pl-btn-light pl-btn-wa" href={WA} target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="pl-hero">
          <div className="pl-hero-bg" aria-hidden="true">
            <img src="/images/tech-support.jpg" alt="" />
            <div className="pl-hero-shade" />
          </div>
          <div className="pl-wrap pl-hero-copy">
            <p className="pl-brand-mark">SKYPC</p>
            <h1>Doorstep tech service you can trust in Jaipur</h1>
            <p className="pl-hero-lead">
              Laptop, desktop, printer, CCTV and AMC — book from the app or talk to us now.
            </p>
            <div className="pl-hero-actions">
              <a className="pl-btn pl-btn-primary" href={PLAY_STORE} target="_blank" rel="noopener">
                Get the app
              </a>
              <a className="pl-btn pl-btn-ghost" href={WEBSITE}>
                Visit skypc.in
              </a>
            </div>
          </div>
        </section>

        <section className="pl-strip" aria-label="Highlights">
          <div className="pl-wrap pl-strip-row">
            <p>
              <strong>Doorstep visits</strong>
              <span>Across Jaipur</span>
            </p>
            <p>
              <strong>Clear pricing</strong>
              <span>Pay after service</span>
            </p>
            <p>
              <strong>Quick support</strong>
              <span>Call or WhatsApp</span>
            </p>
          </div>
        </section>

        <section className="pl-section" id="services">
          <div className="pl-wrap">
            <div className="pl-section-head pl-section-head-row">
              <div>
                <h2>Services</h2>
                <p>Workshop and on-site support for homes, shops and offices.</p>
              </div>
              <a className="pl-see-all" href={`${WEBSITE}/services`}>
                See all
              </a>
            </div>
            <ServicesRail services={services} />
          </div>
        </section>

        <section className="pl-section pl-about" id="about">
          <div className="pl-wrap pl-about-grid">
            <div className="pl-about-media">
              <img src="/images/cat-laptop.jpg" alt="Laptop repair work" />
              <img src="/images/genuine-parts.jpg" alt="Service parts and tools" />
            </div>
            <div className="pl-about-copy">
              <p className="pl-eyebrow">Who we are</p>
              <h2>Jaipur’s practical tech desk</h2>
              <p>
                SKYPC helps people and businesses keep devices working — with trained technicians,
                transparent work and fast response.
              </p>
              <ul className="pl-checks">
                <li>On-site and workshop options</li>
                <li>AMC plans for regular care</li>
                <li>App booking + human support</li>
              </ul>
              <a className="pl-btn pl-btn-primary" href={`tel:${PHONE}`}>
                Call {PHONE}
              </a>
            </div>
          </div>
        </section>

        <section className="pl-provider-band" id="provider">
          <div className="pl-wrap pl-provider">
            <div>
              <p className="pl-eyebrow light">For technicians</p>
              <h2>Register as a provider</h2>
              <p>Join SKYPC and take doorstep jobs from customers near you.</p>
            </div>
            <div className="pl-provider-actions">
              <a className="pl-btn pl-btn-light" href={PROVIDER_WA} target="_blank" rel="noopener">
                Register on WhatsApp
              </a>
              <a className="pl-btn pl-btn-ghost" href={PLAY_STORE} target="_blank" rel="noopener">
                Customer app
              </a>
            </div>
          </div>
        </section>

        <section className="pl-section" id="reviews">
          <div className="pl-wrap">
            <div className="pl-section-head">
              <h2>What customers say</h2>
              <p>Feedback from people who booked SKYPC in Jaipur.</p>
            </div>
            <div className="pl-reviews">
              {reviews.map((item) => (
                <article className="pl-review" key={item.name}>
                  <p>“{item.quote}”</p>
                  <div className="pl-review-person">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="pl-footer">
        <div className="pl-wrap pl-footer-grid">
          <div>
            <a className="pl-logo" href="/">
              <img src="/images/logo.jpg" alt="" />
              <span>
                <strong>SKYPC</strong>
                <small>Smart service. Reliable support.</small>
              </span>
            </a>
            <p>Doorstep computer, laptop, printer, CCTV and AMC service in Jaipur.</p>
          </div>
          <div>
            <strong>Explore</strong>
            <a href={WEBSITE}>Website</a>
            <a href={`${WEBSITE}/book`}>Book a visit</a>
            <a href={`${WEBSITE}/services`}>All services</a>
          </div>
          <div>
            <strong>Contact</strong>
            <a href={`mailto:${MAIL}`}>{MAIL}</a>
            <a href={`tel:${PHONE}`}>{PHONE}</a>
            <a href={WA} target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        </div>
        <div className="pl-wrap pl-footer-base">
          <small>© {new Date().getFullYear()} SKYPC. All rights reserved.</small>
        </div>
      </footer>

      <div className="pl-dock" aria-label="Quick contact">
        <a className="pl-btn pl-btn-ghost-dock" href={`tel:${PHONE}`}>
          Call now
        </a>
        <a className="pl-btn pl-btn-primary" href={WA} target="_blank" rel="noopener">
          WhatsApp
        </a>
      </div>
    </>
  );
}
