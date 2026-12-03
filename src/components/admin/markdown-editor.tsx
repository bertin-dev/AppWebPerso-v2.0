"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownEditor({ name, defaultValue = "" }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  return (
    <div className="rounded-lg border border-border">
      <div role="tablist" className="flex gap-1 border-b border-border p-1">
        {(["edit", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className="rounded-md px-3 py-1 text-sm text-muted aria-selected:bg-brand-soft aria-selected:text-brand"
          >
            {t === "edit" ? "Écrire" : "Aperçu"}
          </button>
        ))}
        <span className="ml-auto self-center px-2 text-xs text-muted">Markdown : **gras**, *italique*, ## titre, - liste, [lien](url)</span>
      </div>
      <textarea
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={22}
        className={`w-full resize-y rounded-b-lg bg-surface p-3 font-mono text-sm focus:outline-none ${tab === "edit" ? "" : "hidden"}`}
      />
      {tab === "preview" && (
        <div className="prose-content min-h-80 p-4">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{value || "*Rien à afficher.*"}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
