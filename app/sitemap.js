export default function sitemap() {
  const lastModified = new Date("2026-12-04");

  return [
    {
      url: "https://skypc.in/",
      lastModified,
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: "https://skypc.in/services",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: "https://skypc.in/book",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: "https://skypc.in/amc",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85
    },
    {
      url: "https://skypc.in/blog",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8
    },
    {
      url: "https://skypc.in/about",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7
    },
    {
      url: "https://skypc.in/contact",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7
    },
    {
      url: "https://skypc.in/faqs",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.65
    },
    {
      url: "https://skypc.in/blog/laptop-repair-jaipur",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75
    },
    {
      url: "https://skypc.in/blog/cctv-installation-jaipur",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75
    },
    {
      url: "https://skypc.in/blog/computer-amc-jaipur",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75
    },
    {
      url: "https://skypc.in/blog/slow-wifi-jaipur",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7
    }
  ];
}
