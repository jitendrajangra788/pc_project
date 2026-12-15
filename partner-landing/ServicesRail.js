"use client";

import useAutoRail from "./useAutoRail";

function ServiceCard({ item, shopUrl, clone = false }) {
  const inner = (
    <>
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
      <span className="pl-service-link">Shop now</span>
    </>
  );

  if (clone) {
    return (
      <article className="pl-service" data-clone="1" aria-hidden="true">
        {inner}
      </article>
    );
  }

  return (
    <a className="pl-service" href={shopUrl} style={{ textDecoration: "none", color: "inherit" }}>
      {inner}
    </a>
  );
}

export default function ServicesRail({ services, shopUrl }) {
  const { railRef, loopReady } = useAutoRail(0.55);

  return (
    <div className="pl-services" ref={railRef}>
      {services.map((item) => (
        <ServiceCard key={item.title} item={item} shopUrl={shopUrl} />
      ))}
      {loopReady
        ? services.map((item) => (
            <ServiceCard
              key={`${item.title}-clone`}
              item={item}
              shopUrl={shopUrl}
              clone
            />
          ))
        : null}
    </div>
  );
}
