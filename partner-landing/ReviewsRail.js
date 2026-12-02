"use client";

import useAutoRail from "./useAutoRail";

function ReviewCard({ item, clone = false }) {
  return (
    <article
      className="pl-review"
      {...(clone ? { "data-clone": "1", "aria-hidden": "true" } : {})}
    >
      <p>&ldquo;{item.quote}&rdquo;</p>
      <div className="pl-review-person">
        <img
          src={item.image}
          alt={clone ? "" : item.name}
          loading="lazy"
          decoding="async"
          width={96}
          height={96}
        />
        <div>
          <strong>{item.name}</strong>
          <span>{item.role}</span>
        </div>
      </div>
    </article>
  );
}

export default function ReviewsRail({ reviews }) {
  const { railRef, loopReady } = useAutoRail(0.5);

  return (
    <div className="pl-reviews" ref={railRef}>
      {reviews.map((item) => (
        <ReviewCard key={item.name} item={item} />
      ))}
      {loopReady
        ? reviews.map((item) => (
            <ReviewCard key={`${item.name}-clone`} item={item} clone />
          ))
        : null}
    </div>
  );
}
