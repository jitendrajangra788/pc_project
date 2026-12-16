import { getCachedSiteSettings } from "@/lib/cms-cache";
import { serializeSiteSettings } from "@/lib/site-settings";

function cleanId(value) {
  return String(value || "").trim().replace(/[^A-Z0-9-]/gi, "");
}

/** Verification meta only — keep in <head>. */
export async function TrackingHeadMeta() {
  const settings = serializeSiteSettings(await getCachedSiteSettings());
  const verify = String(settings?.googleSiteVerification || "").trim();
  if (!verify) return null;
  return <meta name="google-site-verification" content={verify} />;
}

/**
 * Analytics after first paint — GTM/GA in <head> compete with LCP on mobile.
 * Load on idle / after short delay so hero can paint first.
 */
export default async function TrackingScripts() {
  const settings = serializeSiteSettings(await getCachedSiteSettings());
  if (!settings) return null;

  const ga4 = cleanId(settings.ga4MeasurementId);
  const gtm = cleanId(settings.gtmContainerId);
  if (!gtm && !ga4) return null;

  const boot = gtm
    ? `(function(){function load(){if(window.__skypcGtm)return;window.__skypcGtm=1;var i='${gtm}';(function(w,d,s,l){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer');}if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:3500});else setTimeout(load,2200);})();`
    : `(function(){function load(){if(window.__skypcGa)return;window.__skypcGa=1;var id='${ga4}';var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s);window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',id);}if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:3500});else setTimeout(load,2200);})();`;

  return <script dangerouslySetInnerHTML={{ __html: boot }} />;
}

export async function TrackingNoscript() {
  const settings = serializeSiteSettings(await getCachedSiteSettings());
  const gtm = cleanId(settings?.gtmContainerId);
  if (!gtm) return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${gtm}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="gtm"
      />
    </noscript>
  );
}
