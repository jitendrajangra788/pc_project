import { getCachedSiteSettings } from "@/lib/cms-cache";
import { serializeSiteSettings } from "@/lib/site-settings";

export default async function TrackingScripts() {
  const settings = serializeSiteSettings(await getCachedSiteSettings());
  if (!settings) return null;

  const ga4 = String(settings.ga4MeasurementId || "").trim();
  const gtm = String(settings.gtmContainerId || "").trim();
  const verify = String(settings.googleSiteVerification || "").trim();

  return (
    <>
      {verify ? <meta name="google-site-verification" content={verify} /> : null}

      {gtm ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm.replace(/[^A-Z0-9-]/gi, "")}');`
          }}
        />
      ) : null}

      {ga4 && !gtm ? (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`} />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4.replace(/[^A-Z0-9-]/gi, "")}');`
            }}
          />
        </>
      ) : null}
    </>
  );
}

export async function TrackingNoscript() {
  const settings = serializeSiteSettings(await getCachedSiteSettings());
  const gtm = String(settings?.gtmContainerId || "").trim().replace(/[^A-Z0-9-]/gi, "");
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
