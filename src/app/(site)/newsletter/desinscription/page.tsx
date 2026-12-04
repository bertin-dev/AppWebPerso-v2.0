import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { verifyUnsubscribe } from "@/lib/newsletter";
import { serviceClient } from "@/lib/supabase/service";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Désinscription de la newsletter",
  robots: { index: false, follow: false },
};

async function unsubscribe(form: FormData) {
  "use server";
  const email = String(form.get("e") ?? "");
  const token = String(form.get("t") ?? "");
  if (!email || !verifyUnsubscribe(email, token)) redirect("/newsletter/desinscription?etat=invalide");
  const { error } = await serviceClient().from("newsletter_subscribers").delete().ilike("email", email);
  if (error) console.error("[newsletter:unsubscribe]", error.message);
  redirect("/newsletter/desinscription?etat=ok");
}

export default function UnsubscribePage({ searchParams }: PageProps<"/newsletter/desinscription">) {
  return (
    <>
      <PageHeader eyebrow="Newsletter" title="Désinscription" />
      <section className="container-page pb-10">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <Suspense fallback={<p className="text-muted">Chargement…</p>}>
            <UnsubscribeBody searchParams={searchParams} />
          </Suspense>
          <Link href="/" className="mt-6 inline-block text-sm text-muted hover:text-white">
            Retour à l&apos;accueil
          </Link>
        </div>
      </section>
    </>
  );
}

async function UnsubscribeBody({ searchParams }: { searchParams: PageProps<"/newsletter/desinscription">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const email = one(sp.e);
  const token = one(sp.t);
  const state = one(sp.etat);
  const valid = state === "" && email !== "" && verifyUnsubscribe(email, token);

  return state === "ok" ? (
    <p>Vous êtes désinscrit(e). Vous ne recevrez plus la newsletter.</p>
  ) : valid ? (
    <form action={unsubscribe} className="grid gap-5">
      <input type="hidden" name="e" value={email} />
      <input type="hidden" name="t" value={token} />
      <p>
        Ne plus recevoir la newsletter à l&apos;adresse <strong className="break-all text-white">{email}</strong> ?
      </p>
      <button className="btn-primary mx-auto">Confirmer la désinscription</button>
    </form>
  ) : (
    <p>Ce lien de désinscription est invalide ou a expiré. Écrivez-moi via la page contact et je vous retirerai de la liste.</p>
  );
}
