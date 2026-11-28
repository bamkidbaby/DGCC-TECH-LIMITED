"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

function getLinkLocation(link: HTMLAnchorElement) {
  return link.dataset.analyticsLocation ?? "site";
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    if (pathname === "/academy") {
      trackEvent("academy_view", { event_category: "engagement" });
    } else if (pathname === "/portfolio") {
      // The site currently has no individual portfolio-project routes.
      trackEvent("portfolio_view", {
        event_category: "engagement",
        project_name: "portfolio_overview",
      });
    } else if (pathname.startsWith("/services/")) {
      const serviceName = document.querySelector("h1")?.textContent?.trim();
      trackEvent("service_view", {
        event_category: "engagement",
        service_name: serviceName || "unknown_service",
      });
    }
  }, [pathname]);

  useEffect(() => {
    const trackLinkClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;

      const href = link.href;
      const location = getLinkLocation(link);
      if (link.dataset.analyticsEvent === "service_enquiry_click") {
        trackEvent("service_enquiry_click", {
          event_category: "lead",
          button_location: location,
          service_name: link.dataset.analyticsService ?? "unknown_service",
        });
      }
      if (/^https:\/\/wa\.me\//i.test(href)) {
        trackEvent("whatsapp_click", {
          event_category: "contact",
          button_location: location,
        });
      } else if (/^tel:/i.test(link.getAttribute("href") ?? "")) {
        trackEvent("phone_click", {
          event_category: "contact",
          button_location: location,
        });
      } else if (/^mailto:/i.test(link.getAttribute("href") ?? "")) {
        trackEvent("email_click", {
          event_category: "contact",
          button_location: location,
        });
      }
    };

    document.addEventListener("click", trackLinkClick);
    return () => document.removeEventListener("click", trackLinkClick);
  }, []);

  return null;
}
