import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "@phosphor-icons/react/ssr";
import { aosProps } from "@/lib/aos";

export const metadata: Metadata = { title: "Portfolio", alternates: { canonical: "/portfolio" }, description: "How DGCC TECH approaches web, technology, creative and print work." };
const workAreas = [
  { title: "Digital presence", text: "Website design and development for organisations that need a clear, usable online home.", image: "/images/services/web-development.jpg", href: "/services/website-design-development" },
  { title: "Technical support", text: "Computer engineering, setup and IT support for the technology people rely on every day.", image: "/images/services/it-support.jpg", href: "/services/computer-engineering-it-support" },
  { title: "Brand and print", text: "Design and printing conversations for materials that need a consistent direction.", image: "/images/services/branding.jpg", href: "/services/branding-graphic-design" },
];

export default function PortfolioPage() {
  return <main className="page portfolio-page">
    <section className="portfolio-hero navy"><div className="wrap portfolio-hero-grid"><div {...aosProps("fade-right")}><p className="hero-eyebrow">Portfolio</p><h1>Work should be shown with care and context.</h1><p className="lede">DGCC TECH helps people and organisations solve digital, technical and creative needs. We publish project details only when they can be represented accurately and with permission.</p><div className="cta"><Link className="btn btn-gold" href="/contact">Discuss your project <ArrowRight aria-hidden="true" /></Link><Link className="btn btn-ghost" href="/services">Explore services</Link></div></div><figure className="portfolio-hero-image" {...aosProps("fade-left", { delay: 80 })}><Image src="/images/services/web-development.jpg" alt="Illustrative workspace for digital project planning" fill priority sizes="(max-width: 860px) 100vw, 45vw" className="hero-photo" /><figcaption>Illustrative service image</figcaption></figure></div></section>
    <section className="section"><div className="wrap portfolio-manifesto"><div><p className="service-eyebrow">A responsible showcase</p><h2>Capability is more than a gallery.</h2></div><div className="prose"><p>Client names, systems, designs and results can be sensitive. Rather than use invented case studies or unapproved client work, this page sets out the types of work DGCC TECH is equipped to discuss.</p><p>Approved project material can be added here with the right context: the brief, the work delivered and only the outcomes a client has agreed to share.</p></div></div></section>
    <section className="section alt"><div className="wrap"><div className="section-head"><p className="service-eyebrow">Ways we contribute</p><h2>Practical work across connected disciplines.</h2><p>These are service areas, not claims about specific public client projects.</p></div><div className="portfolio-work-list">{workAreas.map((area, index) => <article key={area.title} className={`portfolio-work portfolio-work--${index + 1}`} {...aosProps("fade-up", { delay: index * 70 })}><figure><Image src={area.image} alt={`Illustrative image for ${area.title.toLowerCase()}`} fill sizes="(max-width: 800px) 100vw, 45vw" className="hero-photo" /></figure><div><span>{String(index + 1).padStart(2, "0")}</span><h3>{area.title}</h3><p>{area.text}</p><Link className="service-showcase-link" href={area.href}>Explore this service <ArrowRight aria-hidden="true" /></Link></div></article>)}</div></div></section>
    <section className="section"><div className="wrap portfolio-standards" {...aosProps("zoom-in")}><ShieldCheck aria-hidden="true" /><div><p className="service-eyebrow">When work is ready to share</p><h2>A portfolio built on approved facts.</h2><p>Future project entries will identify the work truthfully, use approved imagery and link to a relevant destination only when one exists.</p></div></div></section>
    <section className="cta-band navy"><div className="wrap cta-inner"><div><h2>Have a project in mind?</h2><p>Share the outcome you need, who it is for and any useful reference material.</p></div><Link className="btn btn-gold" href="/contact">Start a conversation <ArrowRight aria-hidden="true" /></Link></div></section>
  </main>;
}
