import {
  BUY_WA,
  MAIL,
  PHONE,
  PROVIDER_WA,
  reviews,
  seo,
  services,
  SHOP_URL,
  WEBSITE
} from "./data";
import Logo from "./Logo";
import ReviewsRail from "./ReviewsRail";
import ServicesRail from "./ServicesRail";

export default function PartnerPage() {
  return (
    <>
      <header className="pl-header">
        <div className="pl-wrap pl-header-row">
          <Logo />
          <nav className="pl-nav" aria-label="Primary">
            <a href="#products">Products</a>
            <a href="#about">About</a>
            <a href="#partner">Partners</a>
          </nav>
          <div className="pl-header-actions">
            <a className="pl-link" href={`tel:${PHONE}`}>
              {PHONE}
            </a>
            <a
              className="pl-btn pl-btn-light pl-btn-wa"
              href={BUY_WA}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp to buy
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
              <p className="pl-hero-eyebrow">{seo.heroEyebrow}</p>
              <p className="pl-brand-mark">SKYPC</p>
              <p className="pl-hero-lead">{seo.heroLead}</p>
              <ul className="pl-hero-chips" aria-label="Product categories">
                {seo.heroChips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
              <div className="pl-hero-actions">
                <a className="pl-btn pl-btn-primary" href={WEBSITE} target="_blank" rel="noopener noreferrer">
                  Visit Website
                </a>
                <a className="pl-btn pl-btn-ghost" href={`tel:${PHONE}`}>
                  Call to buy
                </a>
              </div>
              <p className="pl-hero-trust">Retail store · Genuine stock · Clear Jaipur pricing</p>
            </div>
          </div>
        </section>

        <section className="pl-strip" aria-label="Highlights">
          <div className="pl-wrap pl-strip-row">
            <p>
              <strong className="pl-strip-full">Laptops &amp; desktops</strong>
              <strong className="pl-strip-short" aria-hidden="true">
                Laptops
              </strong>
              <span>In stock to buy</span>
            </p>
            <p>
              <strong>Clear pricing</strong>
              <span>No hidden charges</span>
            </p>
            <p>
              <strong className="pl-strip-full">Parts &amp; accessories</strong>
              <strong className="pl-strip-short" aria-hidden="true">
                Parts
              </strong>
              <span>RAM, SSD &amp; more</span>
            </p>
          </div>
        </section>

        <section className="pl-section" id="products">
          <div className="pl-wrap">
            <div className="pl-section-head pl-section-head-row">
              <div>
                <p>{seo.servicesLead}</p>
              </div>
            </div>
            <ServicesRail services={services} shopUrl={SHOP_URL} />
          </div>
        </section>

        <section className="pl-section pl-about" id="about">
          <div className="pl-wrap pl-about-grid">
            <div className="pl-about-media">
              <img
                src="/partner/cards/cat-laptop.jpg"
                alt="Laptops and computers for sale in Jaipur"
                loading="lazy"
                decoding="async"
                width={640}
                height={480}
                sizes="(max-width: 900px) 100vw, 420px"
              />
              <img
                src="/partner/cards/genuine-parts.jpg"
                alt="Computer parts and accessories for sale"
                loading="lazy"
                decoding="async"
                width={640}
                height={360}
                sizes="(max-width: 900px) 100vw, 420px"
              />
            </div>
            <div className="pl-about-copy">
              <p className="pl-eyebrow">Retail store</p>
              <p>{seo.aboutLead}</p>
              <ul className="pl-checks">
                <li>We sell laptops, desktops and custom PC builds</li>
                <li>We sell genuine RAM, SSD, batteries and accessories</li>
                <li>We sell CCTV kits, printers and networking gear</li>
              </ul>
              <p className="pl-hero-trust" style={{ marginTop: "0.75rem" }}>
                This landing page promotes product sales only.
              </p>
              <a className="pl-btn pl-btn-primary pl-about-call" href={SHOP_URL}>
                <span className="pl-call-full">Browse products</span>
                <span className="pl-call-short">Shop now</span>
              </a>
            </div>
          </div>
        </section>

        <section className="pl-provider-band" id="partner">
          <div className="pl-wrap pl-provider">
            <div>
              <p className="pl-eyebrow light">For resellers</p>
              <p>{seo.providerLead}</p>
            </div>
            <div className="pl-provider-actions">
              <a
                className="pl-btn pl-btn-light"
                href={PROVIDER_WA}
                target="_blank"
                rel="noopener noreferrer"
              >
                Partner on WhatsApp
              </a>
              <a className="pl-btn pl-btn-ghost" href={SHOP_URL}>
                View catalogue
              </a>
            </div>
          </div>
        </section>

        <section className="pl-section" id="reviews">
          <div className="pl-wrap">
            <div className="pl-section-head">
              <p>{seo.reviewsLead}</p>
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
              SKYPC retail store in Jaipur — laptops, computer parts, CCTV kits, printers and
              accessories for sale.
            </p>
          </div>
          <div>
            <strong>Shop</strong>
            <a href={SHOP_URL}>All products</a>
            <a href={`tel:${PHONE}`}>Call to buy</a>
            <a href={BUY_WA} target="_blank" rel="noopener noreferrer">
              WhatsApp to buy
            </a>
          </div>
          <div>
            <strong>Contact</strong>
            <a href={`mailto:${MAIL}`}>{MAIL}</a>
            <a href={`tel:${PHONE}`}>{PHONE}</a>
          </div>
        </div>
        <div className="pl-wrap pl-footer-base">
          <small>© 2026 SKYPC. All rights reserved. Product sales only.</small>
        </div>
      </footer>
    </>
  );
}
