"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CaretDown, List, Phone, X } from "@phosphor-icons/react";
import { services } from "@/lib/services";

const navigation = [
  { label: "Academy", href: "/academy" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Contact", href: "/contact" },
] as const;

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const navId = useId();
  const servicesMenuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const servicesMenuRef = useRef<HTMLDivElement>(null);
  const servicesActive = pathname === "/services" || pathname.startsWith("/services/");

  const closeNavigation = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  useEffect(() => {
    if (!menuOpen) return;

    const { overflow: htmlOverflow } = document.documentElement.style;
    const { overflow: bodyOverflow } = document.body.style;
    // Keep the document in its normal layout flow so the fixed mobile header
    // remains pinned to the viewport while the navigation is open.
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = bodyOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setServicesOpen(false);
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeNavigation();
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const handleServicesKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setServicesOpen(true);
      requestAnimationFrame(() => servicesMenuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus());
    }
  };

  const handleServicesMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const links = Array.from(servicesMenuRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "Escape") {
      event.preventDefault();
      setServicesOpen(false);
      servicesButtonRef.current?.focus();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const nextIndex = (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links[nextIndex]?.focus();
    }
  };

  return (
    <header className="site-header navy" ref={headerRef}>
      <div className="wrap header-wrap">
        <Link className="brand" href="/" aria-label="DGCC Tech Limited, home">
          <Image src="/images/logo.png" alt="" width={40} height={40} priority />
          <span className="brand-copy">
            <span className="brand-word">DGCC TECH LTD</span>
            <span className="brand-tagline">Connecting dots in tech.</span>
          </span>
        </Link>

        <nav className={`nav ${menuOpen ? "open" : ""}`} id={navId} aria-label="Main navigation">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={closeNavigation}>Home</Link>
          <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined} onClick={closeNavigation}>About</Link>
          <div className={`services-nav ${servicesOpen ? "is-open" : ""}`}>
            <div className="services-nav-trigger">
              <Link href="/services" aria-current={servicesActive ? "page" : undefined} onClick={closeNavigation}>Services</Link>
              <button ref={servicesButtonRef} type="button" className="services-toggle" aria-label="Open services menu" aria-expanded={servicesOpen} aria-controls={servicesMenuId} onClick={() => setServicesOpen((open) => !open)} onKeyDown={handleServicesKeyDown}>
                <CaretDown aria-hidden="true" />
              </button>
            </div>
            <div ref={servicesMenuRef} className="services-menu" id={servicesMenuId} aria-label="Services" onKeyDown={handleServicesMenuKeyDown}>
              <Link className="services-menu-overview" href="/services" onClick={closeNavigation}>
                <span>All services</span><small>Explore how we can help</small>
              </Link>
              <div className="services-menu-links">
                {services.map((service) => <Link key={service.slug} href={`/services/${service.slug}`} onClick={closeNavigation}>{service.title}</Link>)}
              </div>
            </div>
          </div>
          {navigation.map(({ label, href }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={closeNavigation}>{label}</Link>)}
          <Link className="nav-mobile-cta" href="/contact" onClick={closeNavigation}>Request a Project <ArrowUpRight aria-hidden="true" /></Link>
        </nav>

        <Link className="header-cta" href="/contact">Start a Project <Phone aria-hidden="true" /></Link>
        <button ref={menuButtonRef} className="menu-btn" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls={navId} onClick={() => setMenuOpen((current) => !current)}>
          {menuOpen ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
