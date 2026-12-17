export const HOME_SECTION_TYPES = [
  { type: "hero", label: "Hero slider", description: "Offer slides with image, text and CTA" },
  { type: "categories", label: "Category chips", description: "Uses published categories catalogue" },
  { type: "services", label: "Services rail", description: "Heading for the services grid" },
  { type: "why", label: "Why choose us", description: "Trust / about highlight" },
  { type: "steps", label: "How it works", description: "Step-by-step process" },
  { type: "banner", label: "Promo banner", description: "Full-width promo with CTA" },
  { type: "cta", label: "Call to action", description: "Simple booking CTA block" }
];

export function blankSection(type) {
  const meta = HOME_SECTION_TYPES.find((row) => row.type === type) || { type, label: type };
  const defaults = {
    hero: {
      title: "Doorstep laptop & computer repair in Jaipur",
      slides: [
        {
          kicker: "Doorstep laptop repair Jaipur",
          heading: "Same-day laptop repair in Jaipur — screen, battery & slow PC",
          cta: "Book now",
          href: "/book",
          image: "/images/laptop-repair.jpg"
        },
        {
          kicker: "CCTV installation Jaipur",
          heading: "CCTV installation in Jaipur with phone viewing setup",
          cta: "Book now",
          href: "/book",
          image: "/images/cctv-install.jpg"
        },
        {
          kicker: "Computer AMC Jaipur",
          heading: "Annual maintenance for offices, shops and home PCs",
          cta: "Book now",
          href: "/book",
          image: "/images/computer-amc.jpg"
        }
      ]
    },
    categories: { source: "categories" },
    services: {
      kicker: "Services",
      title: "Laptop, CCTV, printer & AMC services in Jaipur",
      lede: "Add a short description for this section."
    },
    why: {
      title: "Why Jaipur chooses SKYPC",
      lead: "Write a short trust-building line."
    },
    steps: {
      title: "How doorstep computer repair works in Jaipur",
      lede: "Simple steps. Quick solution.",
      items: [
        { title: "Step one", text: "Explain this step." },
        { title: "Step two", text: "Explain this step." }
      ]
    },
    banner: {
      kicker: "Limited offer",
      title: "Promo headline",
      text: "Supporting line for this banner.",
      cta: "Book now",
      href: "/book",
      image: "/images/cctv-install.jpg?v=4"
    },
    cta: {
      title: "Ready to book a visit?",
      text: "Same-day support across Jaipur.",
      cta: "Book now",
      href: "/book"
    }
  };
  return {
    id: `temp-${type}-${Date.now()}`,
    type,
    title: meta.label,
    visible: true,
    sortOrder: 99,
    content: defaults[type] || {}
  };
}
