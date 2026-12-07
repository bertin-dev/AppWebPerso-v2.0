/** Petits graphiques du tableau de bord (HTML/CSS, sans bibliothèque). */

export type MonthPoint = { key: string; label: string; value: number };

const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** Regroupe des dates ISO par mois (heure de Douala) sur les `n` derniers mois. */
export function byMonth(dates: string[], now: Date, n = 12): MonthPoint[] {
  const shift = (d: Date) => new Date(d.getTime() + 3_600_000); // UTC+1
  const ref = shift(now);
  const points: MonthPoint[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    points.push({ key, label: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`, value: 0 });
  }
  const index = new Map(points.map((p, i) => [p.key, i]));
  for (const iso of dates) {
    const d = shift(new Date(iso));
    const i = index.get(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
    if (i != null) points[i].value++;
  }
  return points;
}

/** Histogramme mensuel à une seule série : barres fines, info-bulle au survol, tableau accessible. */
export function MonthlyBars({ title, unit, data }: { title: string; unit: string; data: MonthPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((n, d) => n + d.value, 0);
  const peak = data.reduce((a, b) => (b.value > a.value ? b : a), data[0]);
  return (
    <section className="card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-muted">
          <span className="text-xl font-bold text-text">{total}</span> sur 12 mois
        </p>
      </div>
      <div className="relative mt-6 h-40" aria-hidden>
        {/* lignes de repère discrètes */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-border/60" />
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-border/40" />
        <span className="absolute -top-2.5 right-0 bg-surface pl-1 text-[10px] text-muted">{max}</span>
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-border">
          {data.map((d) => (
            <div key={d.key} className="group relative flex h-full flex-1 items-end justify-center">
              {/* zone de survol = toute la colonne (plus grande que la barre) */}
              <div
                className="w-full max-w-7 rounded-t bg-brand transition group-hover:bg-brand-strong"
                style={{ height: d.value ? `${(d.value / max) * 100}%` : "2px", opacity: d.value ? 1 : 0.25 }}
              />
              {d.key === peak.key && d.value > 0 && (
                <span className="absolute text-[11px] font-medium text-text" style={{ bottom: `calc(${(d.value / max) * 100}% + 4px)` }}>
                  {d.value}
                </span>
              )}
              <span className="pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md border border-border bg-surface-2 px-2 py-1 text-xs whitespace-nowrap shadow-lg group-hover:block">
                {d.label} · <strong>{d.value}</strong> {unit}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[10px] text-muted" aria-hidden>
        {data.map((d, i) => (
          <span key={d.key} className="flex-1 text-center">
            {i % 2 === data.length % 2 ? d.label.split(" ")[0] : ""}
          </span>
        ))}
      </div>
      <details className="mt-3 text-xs text-muted">
        <summary className="cursor-pointer">Voir le tableau</summary>
        <table className="mt-2 w-full">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.key} className="border-t border-border/50">
                <th scope="row" className="py-1 text-left font-normal">
                  {d.label}
                </th>
                <td className="py-1 text-right text-text">{d.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

/** Classement horizontal (jauges) : une seule teinte, valeurs en texte. */
export function RankedMeters({ items }: { items: { label: string; href: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ol className="mt-4 grid gap-3">
      {items.map((it, i) => (
        <li key={it.href} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <a href={it.href} target="_blank" className="truncate hover:text-brand">
              <span className="mr-2 text-muted">{i + 1}.</span>
              {it.label}
            </a>
            <span className="shrink-0 tabular-nums">{it.value.toLocaleString("fr-FR")} lect.</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, (it.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
