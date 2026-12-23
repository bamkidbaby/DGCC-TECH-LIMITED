import { services } from "./data";

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}
