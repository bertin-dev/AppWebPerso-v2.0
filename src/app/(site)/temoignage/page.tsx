import type { Metadata } from "next";
import { getTestimonials } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { TestimonialForm } from "@/components/forms/testimonial-form";
import { PageHeader, SectionHeading } from "@/components/ui";
import { Stars, TestimonialCard } from "@/components/testimonial-card";

export const metadata: Metadata = pageMetadata("/temoignage", {
  title: "Témoignages clients",
  description: "Avis de clients sur les applications web et mobiles réalisées par Bertin Mounok, et formulaire pour laisser le vôtre.",
});

export default async function TestimonialPage() {
  const testimonials = await getTestimonials();
  const avg = testimonials.length ? testimonials.reduce((n, t) => n + t.rating, 0) / testimonials.length : 0;
  return (
    <>
      <PageHeader
        eyebrow="Témoignages"
        title={
          <>
            Ce qu&apos;en disent <span className="text-gradient">mes clients</span>
          </>
        }
        aside={
          testimonials.length > 0 && (
            <div className="card px-6 py-4 text-center">
              <p className="text-3xl font-bold text-white">{avg.toFixed(1).replace(".", ",")}</p>
              <Stars rating={Math.round(avg)} className="mt-1" />
              <p className="mt-1 text-xs text-muted">{testimonials.length} avis</p>
            </div>
          )
        }
      >
        Vous avez travaillé avec moi ? Votre retour aide d&apos;autres entreprises à me faire confiance.
      </PageHeader>
      <div className="container-page grid gap-14 py-16 lg:grid-cols-[1fr_440px]">
        <section aria-label="Avis publiés">
          {testimonials.length === 0 ? (
            <p className="card p-8 text-center text-muted">Soyez le premier à laisser un avis.</p>
          ) : (
            <div className="reveal-stagger grid gap-5 sm:grid-cols-2">
              {testimonials.map((t, i) => (
                <TestimonialCard key={t.id} t={t} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
          )}
        </section>
        <section className="card h-fit p-6 lg:sticky lg:top-24">
          <SectionHeading eyebrow="Votre avis" title="Laisser un témoignage" />
          <div className="mt-6">
            <TestimonialForm />
          </div>
        </section>
      </div>
    </>
  );
}
