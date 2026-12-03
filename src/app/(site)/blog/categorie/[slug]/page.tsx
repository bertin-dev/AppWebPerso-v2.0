import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostCategories } from "@/lib/data";
import { BlogIndex } from "@/components/blog-index";

export async function generateStaticParams() {
  const categories = await getPostCategories();
  return categories.length ? categories.map((c) => ({ slug: c.slug })) : [{ slug: "__aucune__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/categorie/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getPostCategories()).find((c) => c.slug === slug);
  return { title: category ? `Blog — ${category.name}` : "Blog" };
}

export default async function BlogCategoryPage({ params }: PageProps<"/blog/categorie/[slug]">) {
  const { slug } = await params;
  if (!(await getPostCategories()).some((c) => c.slug === slug)) notFound();
  return <BlogIndex category={slug} />;
}
