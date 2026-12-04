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
      title: "What do you need help with?",
      slides: [
        {
          kicker: "New offer",
          heading: "Describe your offer here",
          cta: "Book now",
          href: "/book",
          image: "/images/laptop-repair.jpg?v=4"
        }
      ]
    },
    categories: { source: "categories" },
    services: {
      kicker: "Services",
      title: "Our services at a glance",
      lede: "Add a short description for this section."
    },
    why: {
      title: "Why customers choose us",
      lead: "Write a short trust-building line."
    },
    steps: {
      title: "How it works",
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
