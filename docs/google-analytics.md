# Google Analytics 4

DGCC TECH uses the GA4 Web property with measurement ID `G-W0LD59XJG6`.

## Configuration

Set the public measurement ID in `.env.local` for local development:

```bash
NEXT_PUBLIC_GA_ID=G-W0LD59XJG6
```

For Vercel, open **Project → Settings → Environment Variables**, add `NEXT_PUBLIC_GA_ID` with the same value for Production (and Preview if tracking preview deployments is desired), then redeploy. Do not commit `.env.local`.

The root App Router layout conditionally renders Next.js's `GoogleAnalytics` component from `@next/third-parties/google`. If the environment value is absent or malformed, GA4 is not loaded and the site continues to work. GA4's built-in history-change tracking supplies page views for initial loads and client-side navigation; the application does not send a second manual `page_view`.

## Custom events

`src/lib/analytics.ts` provides the typed `trackEvent()` utility. It safely does nothing until GA4 is available, adds a path without query parameters, and must never receive form values or other personal data.

The shared tracker records `whatsapp_click`, `phone_click`, and `email_click` for matching links. It also records `service_view`, `academy_view`, and the portfolio overview `portfolio_view` when those routes open. The site does not currently include individual portfolio-project pages; add a project-specific `portfolio_view` with an approved `project_name` only if those pages are introduced. Service and Academy WhatsApp enquiry CTAs record `service_enquiry_click`. The contact form records `contact_form_submit` only after its existing valid WhatsApp handoff has run; no name, email, phone, subject, or message is sent to GA4.

To instrument future UI, import `trackEvent` in a client component and call it only after the meaningful action succeeds:

```ts
trackEvent("service_enquiry_click", {
  event_category: "lead",
  button_location: "new_component",
  service_name: "Approved service name",
});
```

For normal links, the shared click listener already tracks WhatsApp, `tel:`, and `mailto:` links. Use `data-analytics-location` to identify a link location, and use the existing `data-analytics-event="service_enquiry_click"` pattern only for genuine enquiry CTAs.

## Verify GA4

After deployment, visit the public website in a separate browser session and open **Reports → Realtime** in GA4. You should see an active user and page path shortly after visiting. Open **Admin → Events** to inspect custom events after GA4 has received them (new event names can take time to appear). Use DebugView with Google Tag Assistant or a debug-enabled browser session when deeper event inspection is required.

Recommended key events are `contact_form_submit`, `whatsapp_click`, and `service_enquiry_click`. In **Admin → Events**, locate each verified event and enable **Mark as key event**. Do not mark routine phone, email, page, Academy, service, or portfolio views as key events.

## Privacy

No consent-management system currently exists in this project. Before enabling analytics in a jurisdiction that requires consent, connect GA4 loading and event tracking to the approved consent mechanism. Do not create a banner or send personal information to analytics without the appropriate business and legal approval.
