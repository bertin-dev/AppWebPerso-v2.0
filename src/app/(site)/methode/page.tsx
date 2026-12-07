import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { PageHeader, SectionHeading } from "@/components/ui";
import {
  IconCheck,
  IconCode,
  IconCompass,
  IconFile,
  IconLayers,
  IconPhoneCall,
  IconRocket,
  IconSparkles,
} from "@/components/icons";

export const metadata: Metadata = pageMetadata("/methode", {
  title: "Ma méthode de travail",
  description:
    "Comment se déroule un projet web ou mobile avec Bertin Mounok : découverte, conception UML et maquettes, sprints Agile, tests, mise en production et maintenance.",
});

const STEPS = [
  {
    icon: IconPhoneCall,
    title: "Découverte",
    text: "Un appel ou un échange WhatsApp pour comprendre votre activité, vos utilisateurs, votre budget et vos délais.",
    deliverable: "Un devis détaillé, fonctionnalité par fonctionnalité.",
  },
  {
    icon: IconCompass,
    title: "Analyse & conception",
    text: "Modélisation UML ou Merise, choix de l'architecture et des technologies, intégration ou réalisation des maquettes Figma.",
    deliverable: "Le périmètre validé et un planning par phases.",
  },
  {
    icon: IconCode,
    title: "Développement en sprints",
    text: "Méthode Agile Scrum : des itérations courtes, une démonstration à chaque fin de sprint et un suivi des tâches partagé (Jira, Trello ou Redmine).",
    deliverable: "Une version testable à chaque étape, pas d'effet tunnel.",
  },
  {
    icon: IconLayers,
    title: "Tests & qualité",
    text: "Tests unitaires, revues de code, analyse de la qualité et intégration continue (CI/CD) pour livrer un code fiable et maintenable.",
    deliverable: "Une application stable, prête pour vos utilisateurs.",
  },
  {
    icon: IconRocket,
    title: "Mise en production",
    text: "Configuration du serveur ou du cloud (Azure, AWS, Vercel…), publication sur le Play Store et l'App Store, formation des utilisateurs.",
    deliverable: "Votre application en ligne et vos équipes autonomes.",
  },
  {
    icon: IconSparkles,
    title: "Maintenance & évolution",
    text: "Maintenance corrective et évolutive, optimisation des performances et nouvelles fonctionnalités au fil de vos besoins.",
    deliverable: "Un interlocuteur qui connaît votre projet sur la durée.",
  },
];

const DELIVERABLES = [
  "Le code source complet, sur votre dépôt Git",
  "La documentation technique",
  "Le manuel d'utilisation",
  "La formation des utilisateurs finaux",
  "Les accès à tous vos services (serveur, stores, domaine)",
  "Un passage de relais propre si une autre équipe reprend le projet",
];

const COMMITMENTS = [
  { title: "Réactivité", text: "Réponse sous 24 h les jours ouvrés, sur votre canal préféré : e-mail, WhatsApp ou visio." },
  { title: "Transparence", text: "Vous suivez l'avancement en temps réel et voyez l'application évoluer à chaque sprint." },
  { title: "À distance, partout", text: "Basé à Yaoundé (GMT+1), je travaille avec des clients en Afrique, en Europe et aux États-Unis." },
  { title: "Vous restez propriétaire", text: "Le code, les données et les comptes vous appartiennent, sans dépendance cachée." },
];

export default function MethodPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "Déroulement d'un projet web ou mobile avec Bertin Mounok",
          step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
        }}
      />
      <PageHeader
        eyebrow="Ma méthode"
        title={
          <>
            De l&apos;idée à la mise en production, <span className="text-gradient">sans surprise</span>
          </>
        }
      >
        Six étapes claires, une démonstration à chaque sprint et un projet qui vous appartient entièrement à la livraison.
      </PageHeader>

      <section className="container-page mt-16">
        <ol className="relative grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card card-hover reveal flex flex-col p-6" style={{ "--i": i } as React.CSSProperties}>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-brand/15 text-brand-strong">
                  <s.icon className="size-5" />
                </span>
                <span className="font-mono text-sm text-muted">Étape {String(i + 1).padStart(2, "0")}</span>
              </div>
              <h2 className="title-caps mt-4 text-xl">{s.title}</h2>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-text/85">{s.text}</p>
              <p className="mt-4 flex gap-2 border-t border-border pt-4 text-sm text-muted">
                <IconCheck className="mt-0.5 size-4 shrink-0 text-success" />
                {s.deliverable}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page mt-24 grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="À la livraison" title="Ce que vous recevez" />
          <ul className="reveal mt-8 grid gap-3">
            {DELIVERABLES.map((d) => (
              <li key={d} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/20 text-success">
                  <IconFile className="size-3.5" />
                </span>
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHeading eyebrow="Mes engagements" title="Travailler ensemble" />
          <div className="reveal mt-8 grid gap-4 sm:grid-cols-2">
            {COMMITMENTS.map((c) => (
              <div key={c.title} className="card p-5">
                <p className="font-semibold text-white">{c.title}</p>
                <p className="mt-1 text-sm text-muted">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
