"use server";

import { z } from "zod";
import { fieldErrors, isBot, notifyOwner, rateLimited, sendVisitorMail, type FormState } from "@/lib/forms";
import { PLATFORMS, site } from "@/lib/site";
import { serviceClient } from "@/lib/supabase/service";

const RATE_MSG: FormState = { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
const ERROR_MSG: FormState = { ok: false, message: "Une erreur est survenue. Réessayez plus tard ou écrivez-moi par e-mail." };
// Réponse identique au succès pour ne pas renseigner les robots
const BOT_OK: FormState = { ok: true, message: "Merci, votre message a bien été envoyé." };

const name = z.string().trim().min(2, "Au moins 2 caractères.").max(80, "80 caractères maximum.");
const email = z.email("Adresse e-mail invalide.").trim().toLowerCase().max(200);

// ------------------------------------------------------------------ Contact
const contactSchema = z.object({
  name,
  email,
  subject: z.string().trim().max(150).optional().transform((v) => v || null),
  message: z.string().trim().min(10, "Au moins 10 caractères.").max(5000, "5000 caractères maximum."),
});

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return BOT_OK;
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs indiqués.", errors: fieldErrors(parsed.error.issues) };
  try {
    if (await rateLimited("contact", 5, 60)) return RATE_MSG;
    const { error } = await serviceClient().from("contact_messages").insert(parsed.data);
    if (error) throw error;
    await notifyOwner(
      `Nouveau message : ${parsed.data.subject ?? "contact"}`,
      { Nom: parsed.data.name, "E-mail": parsed.data.email, Sujet: parsed.data.subject, Message: parsed.data.message },
      parsed.data.email,
    );
    await sendVisitorMail(
      parsed.data.email,
      "Message bien reçu",
      [
        `Bonjour ${parsed.data.name},`,
        "Merci pour votre message, je l'ai bien reçu. Je vous réponds en général **sous 24 h** (jours ouvrés, heure de Douala, GMT+1).",
        `Pour une question urgente, vous pouvez aussi m'écrire sur [WhatsApp](${site.whatsapp}).`,
        `En attendant, découvrez [mes réalisations](/portfolio) ou [mes articles](/blog).`,
        `À très vite,\n${site.name}`,
      ].join("\n\n"),
    );
    return { ok: true, message: "Merci, votre message a bien été envoyé. Je vous réponds rapidement." };
  } catch (e) {
    console.error("[contact]", e);
    return ERROR_MSG;
  }
}

// ------------------------------------------------------------ Commentaires
const commentSchema = z.object({
  post_id: z.coerce.number().int().positive(),
  parent_id: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  author_name: name,
  author_email: email.optional().or(z.literal("").transform(() => undefined)),
  content: z.string().trim().min(2, "Commentaire trop court.").max(3000, "3000 caractères maximum."),
});

export async function postComment(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { ok: true, message: "Merci ! Votre commentaire sera publié après validation." };
  const parsed = commentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs indiqués.", errors: fieldErrors(parsed.error.issues) };
  try {
    if (await rateLimited("comment", 5, 30)) return RATE_MSG;
    const db = serviceClient();
    const { data: post } = await db.from("posts").select("id, title").eq("id", parsed.data.post_id).eq("published", true).maybeSingle();
    if (!post) return { ok: false, message: "Article introuvable." };
    const { error } = await db.from("comments").insert({ ...parsed.data, parent_id: parsed.data.parent_id ?? null, status: "pending" });
    if (error) throw error;
    await notifyOwner(`Commentaire à modérer : ${post.title}`, {
      Auteur: parsed.data.author_name,
      "E-mail": parsed.data.author_email,
      Commentaire: parsed.data.content,
    });
    return { ok: true, message: "Merci ! Votre commentaire sera publié après validation." };
  } catch (e) {
    console.error("[comment]", e);
    return ERROR_MSG;
  }
}

// -------------------------------------------------------------------- Devis
const quoteSchema = z.object({
  platform: z.enum(Object.keys(PLATFORMS) as [keyof typeof PLATFORMS, ...(keyof typeof PLATFORMS)[]]),
  name,
  email,
  phone: z.string().trim().max(40).optional().transform((v) => v || null),
  company: z.string().trim().max(120).optional().transform((v) => v || null),
  budget: z.string().trim().max(80).optional().transform((v) => v || null),
  deadline: z.string().trim().max(80).optional().transform((v) => v || null),
  message: z.string().trim().min(20, "Décrivez votre projet en quelques phrases (20 caractères minimum).").max(8000),
  modules: z.array(z.coerce.number().int().positive()).max(200).default([]),
});

export async function requestQuote(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return BOT_OK;
  const parsed = quoteSchema.safeParse({ ...Object.fromEntries(form), modules: form.getAll("modules") });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs indiqués.", errors: fieldErrors(parsed.error.issues) };
  const { modules, ...request } = parsed.data;
  try {
    if (await rateLimited("quote", 3, 60)) return RATE_MSG;
    const db = serviceClient();
    const { data: created, error } = await db.from("quote_requests").insert(request).select("id").single();
    if (error) throw error;
    let titles: string[] = [];
    if (modules.length) {
      const { data: valid } = await db.from("quote_modules").select("id, title").in("id", modules).eq("active", true);
      titles = (valid ?? []).map((m) => m.title);
      if (valid?.length) {
        const { error: e2 } = await db
          .from("quote_request_items")
          .insert(valid.map((m) => ({ request_id: created.id, module_id: m.id })));
        if (e2) throw e2;
      }
    }
    await notifyOwner(
      `Demande de devis (${PLATFORMS[request.platform].label}) — ${request.name}`,
      {
        Nom: request.name,
        "E-mail": request.email,
        Téléphone: request.phone,
        Entreprise: request.company,
        Budget: request.budget,
        Délai: request.deadline,
        Projet: request.message,
        Modules: titles.join(", "),
      },
      request.email,
    );
    await sendVisitorMail(
      request.email,
      "Votre demande de devis est bien reçue",
      [
        `Bonjour ${request.name},`,
        `Merci pour votre demande de devis **${PLATFORMS[request.platform].label}**. Je l'étudie et je reviens vers vous **sous 48 h** avec mes questions ou une première estimation.`,
        titles.length ? `Modules sélectionnés :\n${titles.map((t) => `- ${t}`).join("\n")}` : "",
        "Pour gagner du temps, vous pouvez déjà me transmettre en réponse à cet e-mail vos maquettes, cahier des charges ou exemples d'applications qui vous inspirent.",
        `Une question ? Écrivez-moi sur [WhatsApp](${site.whatsapp})${site.bookingUrl ? ` ou [réservez un appel](${site.bookingUrl})` : ""}.`,
        `À très vite,\n${site.name}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    );
    return { ok: true, message: "Merci ! Votre demande de devis a bien été envoyée. Je reviens vers vous sous 48 h." };
  } catch (e) {
    console.error("[quote]", e);
    return ERROR_MSG;
  }
}

// --------------------------------------------------------------- Newsletter
export async function subscribeNewsletter(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { ok: true, message: "Merci pour votre inscription !" };
  const parsed = z.object({ email }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Adresse e-mail invalide.", errors: fieldErrors(parsed.error.issues) };
  try {
    if (await rateLimited("newsletter", 5, 60)) return RATE_MSG;
    const { data: inserted, error } = await serviceClient()
      .from("newsletter_subscribers")
      .upsert({ email: parsed.data.email }, { onConflict: "email", ignoreDuplicates: true })
      .select("email");
    if (error) throw error;
    // Bienvenue uniquement pour une nouvelle inscription
    if (inserted?.length) {
      await sendVisitorMail(
        parsed.data.email,
        "Bienvenue dans la newsletter",
        [
          "Bonjour,",
          "Merci pour votre inscription ! Vous recevrez mes nouveaux articles et retours d'expérience sur le développement web, mobile et .NET, sans spam.",
          "Pour commencer :\n- [Le blog](/blog)\n- [Mes réalisations](/portfolio)\n- [Composer un devis](/services)",
          `À bientôt,\n${site.name}`,
        ].join("\n\n"),
        "newsletter",
      );
    }
    return { ok: true, message: "Merci pour votre inscription !" };
  } catch (e) {
    console.error("[newsletter]", e);
    return ERROR_MSG;
  }
}

// -------------------------------------------------------------- Témoignages
const optText = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const testimonialSchema = z.object({
  author: name,
  role: optText(80),
  company: optText(120),
  project: optText(120),
  rating: z.coerce.number().int().min(1, "Choisissez une note.").max(5),
  content: z.string().trim().min(20, "Au moins 20 caractères.").max(1500, "1500 caractères maximum."),
  email: email.optional().or(z.literal("").transform(() => undefined)),
});

/** Avis proposé par un visiteur : enregistré non publié, à valider dans /admin/temoignages. */
export async function submitTestimonial(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { ok: true, message: "Merci pour votre avis !" };
  const parsed = testimonialSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs indiqués.", errors: fieldErrors(parsed.error.issues) };
  try {
    if (await rateLimited("testimonial", 3, 60)) return RATE_MSG;
    const { error } = await serviceClient().from("testimonials").insert({ ...parsed.data, published: false });
    if (error) throw error;
    const d = parsed.data;
    await notifyOwner(
      `Nouveau témoignage de ${d.author} (${d.rating}/5)`,
      { Auteur: d.author, Fonction: d.role, Entreprise: d.company, Projet: d.project, Note: `${d.rating}/5`, Avis: d.content, "E-mail": d.email },
      d.email,
    );
    return { ok: true, message: "Merci pour votre avis ! Il sera publié après validation." };
  } catch (e) {
    console.error("[testimonial]", e);
    return ERROR_MSG;
  }
}
