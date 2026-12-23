import type { Metadata } from "next";
import ContactPageContent from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Contact us",
  alternates: { canonical: "/contact" },
  description:
    "Contact DGCC TECH Limited for IT support in Ogun State, computer engineering services, web development, technology training and business enquiries.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  return <ContactPageContent initialService={service} />;
}
