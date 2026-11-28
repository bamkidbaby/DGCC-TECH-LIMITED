export type AnalyticsEventName =
  | "whatsapp_click"
  | "contact_form_submit"
  | "phone_click"
  | "email_click"
  | "service_view"
  | "portfolio_view"
  | "academy_view"
  | "service_enquiry_click";

export type AnalyticsEventParameters = Record<
  string,
  string | number | boolean | undefined
>;

declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: string,
      parameters?: AnalyticsEventParameters,
    ) => void;
  }
}

function getPagePath() {
  if (typeof window === "undefined") return undefined;
  // Deliberately omit query strings and fragments: they can contain enquiry data.
  return window.location.pathname;
}

/**
 * Sends a custom GA4 event when the Google tag and a valid public ID are present.
 * It is safe to call from client UI code before GA has finished loading.
 */
export function trackEvent(
  eventName: AnalyticsEventName | (string & {}),
  parameters: AnalyticsEventParameters = {},
) {
  if (
    typeof window === "undefined" ||
    !/^G-[A-Z0-9]+$/i.test(process.env.NEXT_PUBLIC_GA_ID ?? "") ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", eventName, {
    page_path: getPagePath(),
    ...parameters,
  });
}
