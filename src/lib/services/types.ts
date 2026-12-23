export type Service = {
  slug: string;
  id: string;
  title: string;
  cardTitle: string;
  description: string;
  image: string;
  imageAlt: string;
  category: string;
  overview: string;
  audience: string;
  examples: string[];
  benefits: string[];
  deliverables: string[];
  faqs: Array<{ question: string; answer: string }>;
};
