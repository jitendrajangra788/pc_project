import "./styles.css";

export default function PartnerLayout({ children }) {
  return (
    <div className="partner-body" suppressHydrationWarning>
      {children}
    </div>
  );
}
