"use client";

import useAutoRail from "./useAutoRail";

function ServiceCard({ item, clone = false }) {
  return (
    <article
      className="pl-service"
      {...(clone
        ? { "data-clone": "1", "aria-hidden": "true" }
        : {})}
    >
      <span className="pl-service-media">
        <img
          src={item.image}
          alt={clone ? "" : item.title}
          loading="lazy"
          decoding="async"
          width={480}
          height={300}
          sizes="240px"
        />
      </span>
      <strong>{item.title}</strong>
      <span className="pl-service-text">{item.text}</span>
      <span className="pl-service-link">View details</span>
    </article>
  );
}

export default function ServicesRail({ services }) {
  const { railRef, loopReady } = useAutoRail(0.55);

  return (
    <div className="pl-services" ref={railRef}>
      {services.map((item) => (
        <ServiceCard key={item.title} item={item} />
      ))}
      {loopReady
        ? services.map((item) => (
            <ServiceCard key={`${item.title}-clone`} item={item} clone />
          ))
        : null}
    </div>
  );
}
