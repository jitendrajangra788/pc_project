import {
  localBusinessJsonLd,
  MAIL,
  PHONE,
  PLAY_STORE,
  PROVIDER_WA,
  reviews,
  seo,
  services,
  WA,
  WEBSITE
} from "./data";
import Logo from "./Logo";
import ReviewsRail from "./ReviewsRail";
import ServicesRail from "./ServicesRail";

export default function PartnerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />

      <header className="pl-header">
        <div className="pl-wrap pl-header-row">
          <Logo />
          <nav className="pl-nav" aria-label="Primary">
            <a href="#services">Services</a>
            <a href="#about">About</a>
            <a href="#provider">Providers</a>
          </nav>
          <div className="pl-header-actions">
            <a className="pl-link" href={`tel:${PHONE}`}>
              {PHONE}
            </a>
            <a className="pl-btn pl-btn-light pl-btn-wa" href={WA} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="pl-hero">
          <div className="pl-hero-bg" aria-hidden="true">
            <img
              src="/partner/cards/hero.jpg"
              alt=""
              fetchPriority="high"
              decoding="async"
              width={1280}
              height={720}
              sizes="100vw"
            />
            <div className="pl-hero-shade" />
          </div>
          <div className="pl-wrap pl-hero-copy">
            <div className="pl-hero-panel">
              <p className="pl-brand-mark">SKYPC</p>
              <p className="pl-title pl-title-hero">{seo.heroTitle}</p>
              <p className="pl-hero-sub">{seo.heroSupport}</p>
              <p className="pl-hero-lead">{seo.heroLead}</p>
              <div className="pl-hero-actions">
                <a className="pl-btn pl-btn-primary" href={`${WEBSITE}/book`}>
                  Book doorstep visit
                </a>
                <a className="pl-btn pl-btn-ghost" href={`tel:${PHONE}`}>
                  Call now
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="pl-strip" aria-label="Highlights">
          <div className="pl-wrap pl-strip-row">
            <p>
              <strong>Doorstep laptop solution</strong>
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
                <p className="pl-title">{seo.servicesTitle}</p>
                <p>{seo.servicesLead}</p>
              </div>
            </div>
            <ServicesRail services={services} />
          </div>
        </section>

        <section className="pl-section pl-about" id="about">
          <div className="pl-wrap pl-about-grid">
            <div className="pl-about-media">
              <img
                src="/partner/cards/cat-laptop.jpg"
                alt="Doorstep laptop solution in Jaipur"
                loading="lazy"
                decoding="async"
                width={640}
                height={480}
                sizes="(max-width: 900px) 100vw, 420px"
              />
              <img
                src="/partner/cards/genuine-parts.jpg"
                alt="Computer AMC and genuine service parts"
                loading="lazy"
                decoding="async"
                width={640}
                height={360}
                sizes="(max-width: 900px) 100vw, 420px"
              />
            </div>
            <div className="pl-about-copy">
              <p className="pl-eyebrow">Who we are</p>
              <p className="pl-title">{seo.aboutTitle}</p>
              <p>{seo.aboutLead}</p>
              <ul className="pl-checks">
                <li>On-site and workshop laptop / desktop solution</li>
                <li>Computer AMC plans for regular care</li>
                <li>App booking + human WhatsApp support</li>
              </ul>
              <a className="pl-btn pl-btn-primary pl-about-call" href={`tel:${PHONE}`}>
                <span className="pl-call-full">Call {PHONE}</span>
                <span className="pl-call-short">Call now</span>
              </a>
            </div>
          </div>
        </section>

        <section className="pl-provider-band" id="provider">
          <div className="pl-wrap pl-provider">
            <div>
              <p className="pl-eyebrow light">For technicians</p>
              <p className="pl-title">{seo.providerTitle}</p>
              <p>Join SKYPC and take doorstep laptop, CCTV and AMC jobs near you.</p>
            </div>
            <div className="pl-provider-actions">
              <a className="pl-btn pl-btn-light" href={PROVIDER_WA} target="_blank" rel="noopener noreferrer">
                Register on WhatsApp
              </a>
              <a className="pl-btn pl-btn-ghost" href={PLAY_STORE} target="_blank" rel="noopener noreferrer">
                Customer app
              </a>
            </div>
          </div>
        </section>

        <section className="pl-section" id="reviews">
          <div className="pl-wrap">
            <div className="pl-section-head">
              <p className="pl-title">{seo.reviewsTitle}</p>
              <p>Feedback from people who booked SKYPC doorstep tech service.</p>
            </div>
            <ReviewsRail reviews={reviews} />
          </div>
        </section>
      </main>

      <footer className="pl-footer">
        <div className="pl-wrap pl-footer-grid">
          <div>
            <Logo />
            <p>
              Doorstep laptop solution, computer service, printer solution, CCTV installation and computer
              AMC in Jaipur.
            </p>
          </div>
          <div>
            <strong>Explore</strong>
            <a href={WEBSITE}>Website</a>
            <a href={`${WEBSITE}/book`}>Book a visit</a>
            <a href={`tel:${PHONE}`}>Call us</a>
          </div>
          <div>
            <strong>Contact</strong>
            <a href={`mailto:${MAIL}`}>{MAIL}</a>
            <a href={`tel:${PHONE}`}>{PHONE}</a>
            <a href={WA} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
        <div className="pl-wrap pl-footer-base">
          <small>© 2026 SKYPC. All rights reserved.</small>
        </div>
      </footer>
    </>
  );
}
