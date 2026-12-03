// Analyseur minimal de dump phpMyAdmin/MySQL : extrait les colonnes et les lignes
// de chaque `INSERT INTO`. Aucune dépendance.
import { readFileSync } from "node:fs";

/** @returns {Record<string, { columns: string[], rows: Record<string, unknown>[] }>} */
export function parseDump(path) {
  const sql = readFileSync(path, "utf8");
  const tables = {};
  const re = /INSERT INTO `(\w+)` \(([^)]*)\) VALUES\s*/g;
  let m;
  while ((m = re.exec(sql))) {
    const table = m[1];
    const columns = m[2].split(",").map((c) => c.trim().replace(/`/g, ""));
    const { rows, end } = parseValues(sql, re.lastIndex);
    re.lastIndex = end;
    tables[table] ??= { columns, rows: [] };
    for (const values of rows) {
      tables[table].rows.push(Object.fromEntries(columns.map((c, i) => [c, values[i]])));
    }
  }
  return tables;
}

function parseValues(s, i) {
  const rows = [];
  while (i < s.length) {
    while (/\s|,/.test(s[i])) i++;
    if (s[i] === ";") return { rows, end: i + 1 };
    if (s[i] !== "(") throw new Error(`'(' attendu à la position ${i}`);
    i++;
    const row = [];
    for (;;) {
      while (/\s/.test(s[i])) i++;
      if (s[i] === "'") {
        let out = "";
        i++;
        for (;;) {
          const ch = s[i];
          if (ch === "\\") {
            const n = s[i + 1];
            out += { n: "\n", r: "\r", t: "\t", 0: "\0", Z: "\x1a" }[n] ?? n;
            i += 2;
          } else if (ch === "'" && s[i + 1] === "'") {
            out += "'";
            i += 2;
          } else if (ch === "'") {
            i++;
            break;
          } else {
            out += ch;
            i++;
          }
        }
        row.push(out);
      } else {
        let j = i;
        while (s[j] !== "," && s[j] !== ")") j++;
        const raw = s.slice(i, j).trim();
        row.push(raw === "NULL" ? null : Number(raw));
        i = j;
      }
      while (/\s/.test(s[i])) i++;
      if (s[i] === ",") {
        i++;
        continue;
      }
      if (s[i] === ")") {
        i++;
        break;
      }
      throw new Error(`',' ou ')' attendu à la position ${i}`);
    }
    rows.push(row);
  }
  return { rows, end: i };
}
