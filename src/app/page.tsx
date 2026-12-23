import type { Metadata } from "next";
import DgccLanding from "@/components/dgcc-landing";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <DgccLanding key="home" page="home" />;
}
