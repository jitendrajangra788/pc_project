export default function Logo({ tagline = "Buy laptops · Parts · Accessories" }) {
  return (
    <a className="pl-logo" href="/">
      <span className="pl-logo-badge" aria-hidden="true">
        <img
          src="/images/logo.png"
          width={80}
          height={80}
          alt=""
          decoding="async"
        />
      </span>
      <span>
        <strong>SKYPC</strong>
        <small>{tagline}</small>
      </span>
    </a>
  );
}
