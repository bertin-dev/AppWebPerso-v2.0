"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/svg+xml";

/**
 * Téléverse des images directement du navigateur vers le bucket `media`
 * (la RLS de Storage n'autorise que les admins), puis appelle `onUploaded`
 * — une action serveur — avec les chemins obtenus.
 */
export function ImageUploader({
  folder,
  multiple = false,
  label = "Ajouter des images",
  hint = true,
  onUploaded,
}: {
  folder: string;
  multiple?: boolean;
  label?: string;
  hint?: boolean;
  onUploaded: (paths: string[]) => Promise<void>;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const paths: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX_BYTES) throw new Error(`${file.name} dépasse 5 Mo.`);
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${folder}/${crypto.randomUUID()}.${ext}`;
        const { error: e } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
        if (e) throw new Error(`${file.name} : ${e.message}`);
        paths.push(path);
      }
      await onUploaded(paths);
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec du téléversement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="btn-secondary cursor-pointer">
        {busy ? "Téléversement…" : label}
        <input
          type="file"
          accept={ACCEPT}
          multiple={multiple}
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            void upload(e.currentTarget.files);
            e.currentTarget.value = "";
          }}
        />
      </label>
      {hint && <p className="mt-1 text-xs text-muted">JPEG, PNG, WebP, GIF ou SVG — 5 Mo maximum par image.</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
