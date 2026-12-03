// Nettoyage du contenu legacy : entités HTML, mojibake, BBCode → Markdown.

const NAMED = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  eacute: "é", egrave: "è", ecirc: "ê", euml: "ë", Eacute: "É", Egrave: "È", Ecirc: "Ê",
  agrave: "à", acirc: "â", auml: "ä", Agrave: "À", Acirc: "Â",
  ccedil: "ç", Ccedil: "Ç", icirc: "î", iuml: "ï", Icirc: "Î",
  ocirc: "ô", ouml: "ö", Ocirc: "Ô", ugrave: "ù", ucirc: "û", uuml: "ü", Ugrave: "Ù",
  oelig: "œ", OElig: "Œ", aelig: "æ", laquo: "«", raquo: "»",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", ndash: "–", mdash: "—",
  euro: "€", copy: "©", reg: "®", trade: "™", deg: "°", times: "×", middot: "·", bull: "•", infin: "∞", rarr: "→", larr: "←",
};

export function decodeEntities(s) {
  if (s == null) return s;
  let prev;
  // certains textes sont doublement encodés (&amp;eacute;)
  do {
    prev = s;
    s = s
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-zA-Z]+);/g, (m, name) => NAMED[name] ?? m);
  } while (s !== prev);
  return s;
}

const LOWER_MOJIBAKE = { "ã©": "é", "ã¨": "è", "ãª": "ê", "ã§": "ç", "ã´": "ô", "ã®": "î", "ã¢": "â", "ã¹": "ù" };

export function fixMojibake(s) {
  if (s == null) return s;
  return s
    .replace(/[ÃÂ][\u0080-¿]/g, (m) => Buffer.from(m, "latin1").toString("utf8"))
    .replace(/ã[©¨ª§´®¢¹]/g, (m) => LOWER_MOJIBAKE[m] ?? m)
    .replace(/�/g, "");
}

/** Texte brut propre (titres, champs courts). */
export function text(s) {
  if (s == null) return null;
  const out = fixMojibake(decodeEntities(String(s)))
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return out === "" ? null : out;
}

/** Texte multi-ligne propre (descriptions). */
export function paragraph(s) {
  if (s == null) return null;
  const out = fixMojibake(decodeEntities(String(s)))
    .replace(/\r\n?/g, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return out === "" ? null : out;
}

/** BBCode (wysibb) → Markdown. */
export function bbcodeToMarkdown(s) {
  let md = fixMojibake(decodeEntities(String(s ?? "")))
    .replace(/\r\n?/g, "\n")
    .replace(/<br\s*\/?>\n?/gi, "\n");
  // conteneurs de mise en forme sans équivalent Markdown
  md = md.replace(/\[\/?(size|color|font|center|left|right|justify|u|s)(=[^\]]*)?\]/gi, "");
  md = md
    .replace(/\[b\]([\s\S]*?)\[\/b\]/gi, (_, t) => (t.trim() ? `**${t.trim()}**` : ""))
    .replace(/\[i\]([\s\S]*?)\[\/i\]/gi, (_, t) => (t.trim() ? `*${t.trim()}*` : ""))
    .replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, "[$2]($1)")
    .replace(/\[url\]([\s\S]*?)\[\/url\]/gi, "<$1>")
    .replace(/\[img[^\]]*\]([\s\S]*?)\[\/img\]/gi, "![]($1)")
    .replace(/\[code\]([\s\S]*?)\[\/code\]/gi, "\n```\n$1\n```\n")
    .replace(/\[quote[^\]]*\]([\s\S]*?)\[\/quote\]/gi, (_, t) => t.trim().split("\n").map((l) => `> ${l}`).join("\n"))
    .replace(/\[\*\]\s*/g, "\n- ")
    .replace(/\[\/?list[^\]]*\]/gi, "\n")
    .replace(/\[\/?[a-z]+(=[^\]]*)?\]/gi, ""); // balises restantes inconnues
  return md
    .replace(/<[^>]+>/g, "")
    .replace(/ /g, " ")
    .split("\n")
    .map((l) => l.replace(/^[ \t]+/, "").replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function unixToIso(n) {
  return n ? new Date(Number(n) * 1000).toISOString() : null;
}
