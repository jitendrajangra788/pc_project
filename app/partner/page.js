export { default } from "@/partner-landing/PartnerPage";

/** Partner landing should always be fresh after deploy, but cache HTML briefly on CDN. */
export const revalidate = 60;
