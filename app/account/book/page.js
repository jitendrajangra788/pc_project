import { redirect } from "next/navigation";

export const metadata = {
  title: "Book a service | SKYPC",
  description: "Choose a SKYPC service and book a doorstep visit in Jaipur.",
  robots: { index: false, follow: false }
};

export default function AccountBookPage() {
  redirect("/book");
}
