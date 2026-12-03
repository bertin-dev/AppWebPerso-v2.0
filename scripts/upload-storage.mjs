// Envoie les images extraites de l'ancien site (scripts/out/storage) dans le bucket Supabase « media ».
// Usage : node --env-file=.env.local scripts/upload-storage.mjs
// Nécessite NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY. Idempotent (upsert).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (ex. --env-file=.env.local).");
  process.exit(1);
}

const ROOT = join(import.meta.dirname, "out", "storage");
const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml" };

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

const db = createClient(url, key, { auth: { persistSession: false } });
let ok = 0;
let failed = 0;
for (const file of walk(ROOT)) {
  const path = relative(ROOT, file).split(sep).join("/");
  const contentType = TYPES[extname(file).toLowerCase()];
  if (!contentType) continue;
  const { error } = await db.storage.from("media").upload(path, readFileSync(file), { contentType, upsert: true, cacheControl: "31536000" });
  if (error) {
    failed++;
    console.error(`✗ ${path} : ${error.message}`);
  } else {
    ok++;
    if (ok % 20 === 0) console.log(`… ${ok} fichiers envoyés`);
  }
}
console.log(`Terminé : ${ok} envoyé(s), ${failed} échec(s).`);
process.exit(failed ? 1 : 0);
