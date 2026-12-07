"use client";

import { useEffect } from "react";

/**
 * Same public site chrome used on Home / Book — so account pages
 * feel like the same SKYPC site, not a separate logged-in app.
 */
export default function SiteChrome({ children, current = "" }) {
  useEffect(() => {
    let stop = () => {};
    let cancel = false;
    import("../js/main.js")
      .then((mod) => {
        if (cancel) return;
        stop = mod.bootSite?.() || (() => {});
      })
      .catch(() => {});
    return () => {
      cancel = true;
      try {
        stop({ soft: true });
      } catch {
        try {
          stop();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  return (
    <div className="site-chrome">
      <svg className="sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <symbol id="i-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
          <circle cx="12" cy="10" r="2.5" />
        </symbol>
        <symbol id="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </symbol>
        <symbol id="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </symbol>
        <symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </symbol>
        <symbol id="i-wa" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.9 20A9 9 0 1 0 4 16.1L3 21z" />
        </symbol>
      </svg>

      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="wrap header-inner">
          <a className="logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-mark" src="/images/logo.png?v=4" width="80" height="80" alt="SKYPC" />
            <span>
              <strong>SKYPC</strong>
              <small>Smart service. Reliable support.</small>
            </span>
          </a>
          <a
            className="header-loc map-link visitor-place"
            href="https://www.google.com/maps"
            target="_blank"
            rel="noopener"
            title="Your area"
          >
            <svg className="icon" aria-hidden="true">
              <use href="#i-pin" />
            </svg>
            <span className="visitor-spot">Jaipur</span>
          </a>
          <div className="header-search" data-header-search>
            <label className="header-search-field" htmlFor="headerSearchAccount">
              <svg className="icon" aria-hidden="true">
                <use href="#i-search" />
              </svg>
              <input
                id="headerSearchAccount"
                type="search"
                name="q"
                placeholder="Search for services"
                autoComplete="off"
                enterKeyHint="search"
                aria-autocomplete="list"
                aria-controls="headerSearchResultsAccount"
                aria-expanded="false"
              />
            </label>
            <div className="header-search-results" id="headerSearchResultsAccount" role="listbox" hidden />
          </div>
          <nav id="siteNav" className="nav" aria-label="Primary">
            <a href="/">Home</a>
            <a href="/services">Services</a>
            <a href="/blog">Blog</a>
            <a href="/contact">Contact</a>
          </nav>
          <div className="header-actions">
            <a className="login-btn" href="/account" aria-label="Login" title="Login">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" />
                <circle cx="12" cy="9.1" r="2.55" />
                <path d="M7.05 17.75c1.05-2.15 8.85-2.15 9.9 0" />
              </svg>
            </a>
            <button className="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="siteNav">
              <svg className="icon icon-menu" aria-hidden="true">
                <use href="#i-menu" />
              </svg>
              <svg className="icon icon-close" aria-hidden="true">
                <use href="#i-close" />
              </svg>
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" className={`site-chrome-main is-${current || "account"}`}>
        {children}
      </main>

      <footer className="footer">
        <div className="wrap legal">
          <p>© {new Date().getFullYear()} SKYPC. All rights reserved.</p>
          <p>
            <a href="/">Home</a>
            <a href="/services">Services</a>
            <a href="/book">Book a service</a>
            <a href="/blog">Blog</a>
          </p>
        </div>
      </footer>

      <a
        className="wa-float"
        href="https://wa.me/919024683436"
        target="_blank"
        rel="noopener"
        aria-label="Chat on WhatsApp"
      >
        <svg className="icon" aria-hidden="true">
          <use href="#i-wa" />
        </svg>
      </a>
    </div>
  );
}
