import { deleteInboxItem, setInboxStatus } from "@/app/admin/actions";
import { ConfirmButton } from "./confirm-button";

const NEXT: Record<string, [string, string][]> = {
  new: [["read", "Marquer lu"], ["answered", "Répondu"], ["spam", "Spam"]],
  read: [["answered", "Répondu"], ["archived", "Archiver"], ["new", "Non lu"]],
  answered: [["archived", "Archiver"]],
  archived: [["read", "Désarchiver"]],
  spam: [["new", "Pas un spam"]],
};

export function InboxActions({ box, id, status, replyTo, subject }: { box: "messages" | "devis"; id: number; status: string; replyTo: string; subject: string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <a href={`mailto:${replyTo}?subject=${encodeURIComponent(`Re: ${subject}`)}`} className="btn-primary">
        Répondre par e-mail
      </a>
      {(NEXT[status] ?? []).map(([s, label]) => (
        <form key={s} action={setInboxStatus}>
          <input type="hidden" name="box" value={box} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={s} />
          <button className="btn-secondary">{label}</button>
        </form>
      ))}
      <form action={deleteInboxItem}>
        <input type="hidden" name="box" value={box} />
        <input type="hidden" name="id" value={id} />
        <ConfirmButton>Supprimer</ConfirmButton>
      </form>
    </div>
  );
}

export function InboxFilter({ base, current }: { base: string; current: string }) {
  const filters = [
    ["actifs", "À traiter"],
    ["archived", "Archivés"],
    ["spam", "Spam"],
  ];
  return (
    <nav className="mb-6 flex flex-wrap gap-2" aria-label="Filtrer">
      {filters.map(([k, label]) => (
        <a
          key={k}
          href={`${base}?vue=${k}`}
          aria-current={current === k ? "page" : undefined}
          className="btn-secondary aria-[current=page]:border-brand aria-[current=page]:text-brand"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

/** Statuts correspondant à une vue de la boîte de réception. */
export function inboxStatuses(view: string): string[] {
  if (view === "archived") return ["archived"];
  if (view === "spam") return ["spam"];
  return ["new", "read", "answered"];
}
