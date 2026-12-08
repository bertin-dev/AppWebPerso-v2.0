import type { Platform } from "./site";

export type ProjectKind = "entreprise" | "freelance";

export type ProjectImage = { id: number; project_id: number; path: string; alt: string | null; sort_order: number };

export type Project = {
  id: number;
  slug: string;
  title: string;
  kind: ProjectKind;
  platform: Platform;
  started_on: string | null;
  company: string | null;
  client_type: string | null;
  activity: string | null;
  city: string | null;
  position: string | null;
  department: string | null;
  description: string;
  features: string[];
  languages: string | null;
  frameworks: string | null;
  tools: string | null;
  ide: string | null;
  dbms: string | null;
  analysis_method: string | null;
  architecture: string | null;
  deployment: string | null;
  size_mb: number | null;
  url: string | null;
  source_url: string | null;
  published: boolean;
  sort_order: number;
  // Étude de cas et référencement (migration 20261205000000_features.sql)
  challenge?: string | null;
  solution?: string | null;
  results?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  created_at: string;
  project_images?: ProjectImage[];
};

export type PostCategory = { id: number; name: string; slug: string };

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_path: string | null;
  keywords: string[];
  category_id: number | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  /** Date d'envoi de l'article aux abonnés (migration 20261206000000). */
  newsletter_sent_at?: string | null;
  post_categories?: PostCategory | null;
  /** Calculé par getPosts / getPost. */
  reading_minutes?: number;
};

export type CommentStatus = "pending" | "approved" | "rejected" | "spam";

export type PublicComment = {
  id: number;
  post_id: number;
  parent_id: number | null;
  author_name: string;
  content: string;
  is_admin_reply: boolean;
  created_at: string;
};

export type Comment = PublicComment & { author_email: string | null; status: CommentStatus };

export type Media = {
  id: number;
  page: "home" | "about";
  placement: "hero" | "top" | "middle" | "bottom" | "footer";
  path: string;
  title: string | null;
  description: string | null;
  sort_order: number;
};

export type AgendaItem = { id: number; label: string; starts_at: string; ends_at: string };
export type OngoingProject = { id: number; title: string; description: string; published: boolean; created_at: string };

export type Service = {
  id: number;
  platform: Platform;
  title: string;
  description: string;
  technology: string | null;
  technology_version: string | null;
  sort_order: number;
};

export type QuoteModuleCategory = { id: number; name: string; sort_order: number };
export type QuoteModule = {
  id: number;
  category_id: number;
  title: string;
  description: string;
  indicative_price?: number | null;
  active: boolean;
};

export type SolutionCategory = { id: number; name: string; description: string | null; sort_order: number };
export type Solution = { id: number; category_id: number; title: string; summary: string | null; sort_order: number };

export type InboxStatus = "new" | "read" | "answered" | "archived" | "spam";

/** Formule tarifaire affichée sur /services (migration 20261207000000_pricing.sql). */
export type PricingPlan = {
  id: number;
  name: string;
  platform: "web" | "mobile" | "windows" | null;
  price_from: number | null;
  currency: "FCFA" | "EUR" | "USD";
  billing: "once" | "monthly";
  delivery: string | null;
  description: string | null;
  features: string[];
  highlighted: boolean;
};

export type Testimonial = {
  id: number;
  author: string;
  role: string | null;
  company: string | null;
  project: string | null;
  content: string;
  rating: number;
  created_at: string;
};
