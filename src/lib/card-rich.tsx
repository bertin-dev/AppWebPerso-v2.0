import * as simpleIcons from "simple-icons";
import { type Assets, CARD_H, CARD_W, Icon, Qr, onColor, shade } from "./card-parts";
import { type CardDesign, type CardTemplate, bareUrl, handle, initials } from "./cards-shared";

/* ----------------------------------------------------------------------------
 * Modèles « riches » : Prestige (noir & or), Corporate (blanc & bleu),
 * Tech (bleu nuit & cyan), Violet (blanc & violet, photo).
 * Recto : logo, nom, titre, badge, slogan. Verso : coordonnées, expertises, QR.
 * -------------------------------------------------------------------------- */

const RICH = ["prestige", "corporate", "tech", "violet"] as const;
type Rich = (typeof RICH)[number];
export const isRich = (t: CardTemplate): t is Rich => (RICH as readonly string[]).includes(t);

type Theme = { bg: string; ink: string; soft: string; dark: boolean };
function theme(t: Rich, accent: string): Theme {
  switch (t) {
    case "prestige":
      return { bg: "#0a0a0b", ink: "#ffffff", soft: "#d9d9d9", dark: true };
    case "tech":
      return { bg: "linear-gradient(135deg, #06122b 0%, #0a2350 60%, #0b2f66 100%)", ink: "#ffffff", soft: "#c8d6ea", dark: true };
    case "corporate":
      return { bg: "#ffffff", ink: shade(accent, -0.55), soft: "#334155", dark: false };
    default:
      return { bg: "#ffffff", ink: shade(accent, -0.65), soft: "#3f3a52", dark: false };
  }
}

const root = { width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", fontFamily: "Montserrat" } as const;
/** Élément décoratif ; Satori tourne par défaut autour du coin haut-gauche, d'où transformOrigin. */
const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", display: "flex", transformOrigin: "center", ...s });

/* ------------------------------------------------------------------ Décors */

function Decor({ t, accent, face }: { t: Rich; accent: string; face: "recto" | "verso" }) {
  const light = shade(accent, 0.45);
  const deep = shade(accent, -0.35);
  if (t === "prestige") {
    // Arcs dorés dans les coins (cercle de centre cx, cy et de rayon r)
    const ring = (cx: number, cy: number, r: number, w: number, color: string) => (
      <div style={abs({ left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: 2 * r, border: `${w}px solid ${color}` })} />
    );
    return face === "recto" ? (
      <>
        {ring(1150, -250, 420, 22, accent)}
        {ring(1170, -240, 440, 4, light)}
        {ring(-200, 1000, 450, 20, accent)}
        {ring(-170, 1010, 470, 4, light)}
      </>
    ) : (
      <>
        {ring(1150, 800, 420, 22, accent)}
        {ring(1170, 810, 445, 4, light)}
        {ring(-120, -160, 230, 3, deep)}
      </>
    );
  }
  if (t === "corporate") {
    // Vagues bleues (SVG : formes exactes)
    return face === "recto" ? (
      <Svg>
        <defs>
          <linearGradient id="w" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={deep} />
            <stop offset="0.6" stopColor={accent} />
            <stop offset="1" stopColor={shade(accent, 0.3)} />
          </linearGradient>
        </defs>
        <polygon points="0,0 175,0 0,135" fill={accent} />
        <polygon points="0,0 70,0 0,55" fill={deep} />
        <path d="M0,545 C 300,520 650,470 1004,395 L1004,650 L0,650 Z" fill={shade(accent, 0.82)} />
        <path d="M0,570 C 320,560 680,520 1004,450 L1004,650 L0,650 Z" fill="url(#w)" />
      </Svg>
    ) : (
      <Svg>
        <polygon points="0,0 200,0 0,150" fill={shade(accent, 0.8)} />
        <polygon points="0,0 120,0 0,95" fill={accent} />
        <polygon points="1004,470 1004,650 780,650" fill={accent} />
        <polygon points="1004,560 1004,650 890,650" fill={deep} />
      </Svg>
    );
  }
  if (t === "tech") {
    // Pistes de circuit
    const c = shade(accent, -0.15);
    const lines: React.CSSProperties[] =
      face === "recto"
        ? [
            { left: 0, top: 120, width: 170, height: 2 },
            { left: 170, top: 120, width: 2, height: 90 },
            { left: 0, top: 520, width: 120, height: 2 },
            { left: 120, top: 450, width: 2, height: 72 },
            { right: 0, top: 70, width: 210, height: 2 },
            { right: 210, top: 70, width: 2, height: 110 },
            { right: 0, top: 260, width: 120, height: 2 },
          ]
        : [
            { right: 0, top: 60, width: 160, height: 2 },
            { left: 0, top: 40, width: 120, height: 2 },
            { left: 120, top: 40, width: 2, height: 60 },
          ];
    return (
      <>
        <div style={abs({ left: -200, top: -200, width: 620, height: 620, borderRadius: 620, background: `radial-gradient(circle, ${shade(accent, -0.55)} 0%, rgba(0,0,0,0) 70%)` })} />
        {lines.map((l, i) => (
          <div key={i} style={abs({ ...l, background: c, opacity: 0.45 })} />
        ))}
        {lines
          .filter((l) => l.height === 2)
          .map((l, i) => (
            <div
              key={`d${i}`}
              style={abs({
                ...(l.left !== undefined ? { left: Number(l.left) + Number(l.width) - 6 } : { right: Number(l.right) + Number(l.width) - 6 }),
                top: Number(l.top) - 5,
                width: 12,
                height: 12,
                borderRadius: 12,
                border: `2px solid ${c}`,
                opacity: 0.7,
              })}
            />
          ))}
      </>
    );
  }
  // violet : bandes diagonales à droite, comme « / »
  const stripe = (x: number, w: number) => `${x},650 ${x + w},650 ${x + w + 390},0 ${x + 390},0`;
  return face === "recto" ? (
    <Svg>
      <polygon points={stripe(640, 120)} fill={shade(accent, 0.8)} />
      <polygon points={stripe(760, 46)} fill={deep} />
      <polygon points={stripe(806, 150)} fill={accent} />
      <polygon points={stripe(956, 200)} fill={shade(accent, 0.55)} />
    </Svg>
  ) : (
    <Svg>
      <polygon points="0,0 70,0 0,105" fill={shade(accent, 0.7)} />
      <polygon points="1004,0 1004,120 930,0" fill={shade(accent, 0.8)} />
    </Svg>
  );
}

/** Calque SVG plein cadre pour les décors (Satori dessine fidèlement les polygones). */
function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg width={CARD_W} height={CARD_H} viewBox={`0 0 ${CARD_W} ${CARD_H}`} style={{ position: "absolute", left: 0, top: 0 }}>
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ Briques */

function Logo({ c, a, ink, size }: { c: CardDesign; a: Assets; ink: string; size: number }) {
  if (a.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={a.logo} width={size * 1.6} height={size * 1.6} alt="" style={{ objectFit: "contain" }} />;
  }
  const [first = "", second = ""] = initials(c.full_name).split("");
  return (
    <div style={{ display: "flex", position: "relative", alignItems: "center", justifyContent: "center", width: size * 1.7, height: size * 1.4 }}>
      {c.template === "tech" && (
        <div style={abs({ width: size * 1.55, height: size * 1.55, borderRadius: size * 2, border: `10px solid ${c.accent}`, borderLeftColor: "transparent", transform: "rotate(-30deg)" })} />
      )}
      <div style={{ display: "flex", fontSize: size, fontWeight: 800, fontStyle: "normal", letterSpacing: -size * 0.08, lineHeight: 1 }}>
        <span style={{ color: ink }}>{first}</span>
        <span style={{ color: c.accent }}>{second}</span>
      </div>
      {c.template !== "tech" && (
        <div style={abs({ left: size * 0.05, bottom: size * 0.12, width: size * 1.1, height: size * 0.5, borderRadius: size, borderBottom: `${Math.round(size / 14)}px solid ${c.accent}`, transform: "rotate(-14deg)" })} />
      )}
    </div>
  );
}

function Name({ name, ink, accent, size }: { name: string; ink: string; accent: string; size: number }) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : "";
  return (
    <div style={{ display: "flex", flexWrap: "wrap", fontSize: size, lineHeight: 1.05 }}>
      <span style={{ color: ink, fontWeight: 700, marginRight: size * 0.25 }}>{words.join(" ")}</span>
      {last && <span style={{ color: accent, fontWeight: 800 }}>{last}</span>}
    </div>
  );
}

const nameFit = (name: string) => (name.length > 20 ? 46 : name.length > 15 ? 54 : 60);

type Row = { icon: string; text: string; whatsapp?: boolean };
function rows(c: CardDesign): Row[] {
  return [
    c.phone && { icon: "phone", text: c.phone, whatsapp: c.phone_whatsapp },
    c.email && { icon: "mail", text: c.email },
    c.website && { icon: "globe", text: bareUrl(c.website) },
    c.linkedin && { icon: "linkedin", text: `linkedin.com/in/${handle(c.linkedin)}` },
    c.github && { icon: "github", text: `github.com/${handle(c.github)}` },
    c.location && { icon: "pin", text: c.location },
  ]
    .filter(Boolean)
    .slice(0, 4) as Row[];
}

function ContactRows({ c, color, accent, size = 22 }: { c: CardDesign; color: string; accent: string; size?: number }) {
  const bubble = size * 2;
  const glyph = onColor(accent);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: size * 0.7 }}>
      {rows(c).map((r) => (
        <div key={r.icon} style={{ display: "flex", alignItems: "center", gap: size * 0.75, fontSize: size, color, fontWeight: 600 }}>
          <div style={{ display: "flex", width: bubble, height: bubble, borderRadius: bubble, alignItems: "center", justifyContent: "center", background: accent, flexShrink: 0 }}>
            <Icon name={r.icon} color={glyph} size={size * 1.05} />
          </div>
          <span>{r.text}</span>
          {r.whatsapp && (
            <svg width={size * 1.2} height={size * 1.2} viewBox="0 0 24 24" style={{ marginLeft: 4 }}>
              <path d={simpleIcons.siWhatsapp.path} fill="#25d366" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

function Checklist({ title, items, ink, accent, size = 19 }: { title: string | null; items: string[]; ink: string; accent: string; size?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {title && <div style={{ display: "flex", fontSize: size * 1.25, fontWeight: 700, color: accent, marginBottom: size * 0.5 }}>{title}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", rowGap: size * 0.5 }}>
      {items.map((it) => (
        <div key={it} style={{ display: "flex", width: "50%", alignItems: "center", gap: size * 0.55, fontSize: size, color: ink, fontWeight: 500 }}>
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={accent} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{it}</span>
        </div>
      ))}
      </div>
    </div>
  );
}

function QrBlock({ src, label, color, size = 150 }: { src: string; label: string; color: string; size?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Qr src={src} size={size} pad={10} radius={12} />
      <div style={{ display: "flex", fontSize: 22, fontStyle: "italic", fontWeight: 600, color }}>{label}</div>
    </div>
  );
}

/** Logos des technologies (simple-icons) : « .NET », « Node.js », « Flutter »… */
const ICON_INDEX = (() => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9#+]/g, "");
  const map = new Map<string, { path: string; hex: string; title: string; stroke?: boolean }>();
  for (const v of Object.values(simpleIcons) as unknown[]) {
    if (v && typeof v === "object" && "path" in v && "title" in v && "hex" in v) {
      const icon = v as { path: string; hex: string; title: string; slug: string };
      map.set(norm(icon.title), icon);
      map.set(norm(icon.slug), icon);
    }
  }
  // Pas de logo officiel « DevOps » : symbole ∞ (boucle build → déploiement → suivi)
  map.set("devops", { path: "M18.2 7.8c-2.4 0-4 2.2-6.2 4.2-2.2-2-3.8-4.2-6.2-4.2a4.2 4.2 0 0 0 0 8.4c2.4 0 4-2.2 6.2-4.2 2.2 2 3.8 4.2 6.2 4.2a4.2 4.2 0 0 0 0-8.4z", hex: "4fc3f7", title: "DevOps", stroke: true });
  return { get: (name: string) => map.get(norm(name)) ?? map.get(norm(name.replace(/^\./, "dot"))) };
})();

function TechRow({ names, accent }: { names: string[]; accent: string }) {
  return (
    <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
      {names.map((n) => {
        const icon = ICON_INDEX.get(n);
        const [r, g, b] = icon ? [0, 2, 4].map((i) => parseInt(icon.hex.slice(i, i + 2), 16)) : [0, 0, 0];
        const color = icon && (r * 299 + g * 587 + b * 114) / 1000 > 60 ? `#${icon.hex}` : "#ffffff";
        return (
          <div
            key={n}
            style={{
              display: "flex",
              height: 62,
              minWidth: 62,
              padding: icon ? 0 : "0 14px",
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.08)",
              border: `2px solid ${shade(accent, -0.3)}`,
              fontSize: 20,
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            {icon ? (
              <svg width={36} height={36} viewBox="0 0 24 24">
                {icon.stroke ? (
                  <path d={icon.path} fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round" />
                ) : (
                  <path d={icon.path} fill={color} />
                )}
              </svg>
            ) : (
              n
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Recto */

export function RichRecto({ c, a }: { c: CardDesign & { template: Rich }; a: Assets }) {
  const t = c.template;
  const th = theme(t, c.accent);
  const accentText = t === "corporate" || t === "violet" ? c.accent : t === "prestige" ? shade(c.accent, 0.15) : c.accent;
  const titleColor = t === "corporate" ? c.accent : th.ink;
  const nameSz = nameFit(c.full_name) - (t === "violet" ? 6 : 0);
  const pill = (bg: string, fg: string) =>
    c.experience_badge && (
      <div style={{ display: "flex", marginTop: 22, padding: "10px 26px", borderRadius: 40, background: bg, color: fg, fontSize: 25, fontWeight: 600, alignSelf: "flex-start" }}>
        {c.experience_badge}
      </div>
    );

  const text = (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
      <Name name={c.full_name} ink={th.ink} accent={accentText} size={nameSz} />
      {c.job_title && <div style={{ display: "flex", marginTop: 16, fontSize: 32, fontWeight: 600, color: titleColor, lineHeight: 1.15 }}>{c.job_title}</div>}
      {c.job_subtitle && <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color: titleColor, lineHeight: 1.15 }}>{c.job_subtitle}</div>}
      {t === "prestige" && c.experience_badge && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 20, fontSize: 25, fontStyle: "italic", color: th.soft }}>
          <div style={{ display: "flex", width: 46, height: 4, borderRadius: 4, background: c.accent, transform: "rotate(-12deg)" }} />
          {c.experience_badge}
        </div>
      )}
      {t === "corporate" && pill(shade(c.accent, -0.25), "#ffffff")}
      {t === "violet" && pill(c.accent, "#ffffff")}
      {t === "tech" && c.motto && <div style={{ display: "flex", marginTop: 20, fontSize: 25, fontStyle: "italic", color: th.soft }}>{c.motto}</div>}
    </div>
  );

  const divider = <div style={{ display: "flex", width: 4, height: 280, borderRadius: 4, background: c.accent, margin: "0 44px", flexShrink: 0 }} />;
  const left =
    t === "violet" ? (
      a.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.photo} width={270} height={270} alt="" style={{ borderRadius: 270, border: `9px solid ${c.accent}`, objectFit: "cover", flexShrink: 0, marginRight: 40 }} />
      ) : (
        <div style={{ display: "flex", marginRight: 30 }}>
          <Logo c={c} a={a} ink={th.ink} size={130} />
        </div>
      )
    ) : (
      <>
        <Logo c={c} a={a} ink={th.ink} size={130} />
        {divider}
      </>
    );

  return (
    <div style={{ ...root, background: th.bg }}>
      <Decor t={t} accent={c.accent} face="recto" />
      <div style={{ display: "flex", flex: 1, alignItems: "center", padding: t === "tech" ? "40px 60px 140px 50px" : t === "violet" ? "40px 190px 90px 44px" : "40px 50px 110px 40px" }}>
        {left}
        {text}
      </div>
      {t === "prestige" && c.motto && (
        <div style={abs({ left: 120, bottom: 44, maxWidth: 440, fontSize: 25, fontStyle: "italic", color: th.ink, lineHeight: 1.35 })}>{c.motto}</div>
      )}
      {t === "corporate" && c.motto && <div style={abs({ left: 56, bottom: 40, fontSize: 26, fontStyle: "italic", fontWeight: 600, color: "#ffffff" })}>{c.motto}</div>}
      {t === "violet" && c.motto && <div style={abs({ left: 56, bottom: 38, fontSize: 27, fontStyle: "italic", fontWeight: 700, color: c.accent })}>{c.motto}</div>}
      {t === "tech" && c.tech_stack.length > 0 && (
        <div style={abs({ right: 60, bottom: 48 })}>
          <TechRow names={c.tech_stack} accent={c.accent} />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Verso */

export function RichVerso({ c, a }: { c: CardDesign & { template: Rich }; a: Assets }) {
  const t = c.template;
  const th = theme(t, c.accent);
  const scan = c.qr_target === "vcard" ? "Ajoutez-moi" : "Scannez-moi";

  if (t === "prestige") {
    return (
      <div style={{ ...root, background: th.bg, flexDirection: "column", justifyContent: "center", padding: "40px 64px" }}>
        <Decor t={t} accent={c.accent} face="verso" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ContactRows c={c} color={th.ink} accent={c.accent} size={24} />
          {c.show_qr && a.qr && <QrBlock src={a.qr} label={scan} color={th.ink} size={165} />}
        </div>
        <div style={{ display: "flex", marginTop: 30, width: "82%", height: 3, background: `linear-gradient(90deg, ${c.accent}, rgba(0,0,0,0))` }} />
        {c.expertises.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 18, maxWidth: 800 }}>
            {c.expertise_title && <div style={{ display: "flex", fontSize: 23, fontWeight: 700, color: shade(c.accent, 0.15) }}>{c.expertise_title}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 6, fontSize: 21, color: th.ink, lineHeight: 1.45 }}>
              {c.expertises.map((e, i) => (
                <span key={e} style={{ display: "flex" }}>
                  {e}
                  {i < c.expertises.length - 1 && <span style={{ color: c.accent, margin: "0 10px" }}>•</span>}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const band = t === "tech" || t === "violet";
  const bandBg =
    t === "tech" ? `linear-gradient(90deg, ${shade(c.accent, -0.2)}, ${c.accent}, ${shade(c.accent, -0.2)})` : `linear-gradient(90deg, ${shade(c.accent, -0.2)}, ${c.accent}, ${shade(c.accent, 0.3)})`;
  const bubble = t === "corporate" ? shade(c.accent, -0.15) : c.accent;
  return (
    <div style={{ ...root, background: th.bg, flexDirection: "column" }}>
      <Decor t={t} accent={c.accent} face="verso" />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", padding: "30px 60px 20px 64px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ContactRows c={c} color={th.ink} accent={bubble} size={22} />
          {c.show_qr && a.qr && <QrBlock src={a.qr} label={scan} color={t === "violet" ? c.accent : th.ink} size={150} />}
        </div>
        {c.expertises.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, paddingTop: 18, borderTop: `3px solid ${t === "tech" ? shade(c.accent, -0.3) : shade(c.accent, 0.6)}` }}>
            <Checklist title={c.expertise_title} items={c.expertises.slice(0, 8)} ink={th.ink} accent={c.accent} size={20} />
          </div>
        )}
      </div>
      {c.tagline &&
        (band ? (
          <div style={{ display: "flex", height: 80, flexShrink: 0, alignItems: "center", justifyContent: "center", background: bandBg, fontSize: 26, fontStyle: "italic", fontWeight: 700, color: onColor(c.accent) }}>
            {c.tagline}
          </div>
        ) : (
          <div style={{ display: "flex", padding: "0 64px 40px", fontSize: 25, fontStyle: "italic", fontWeight: 700, color: c.accent }}>{c.tagline}</div>
        ))}
    </div>
  );
}

export const RICH_SIZE = { width: CARD_W, height: CARD_H };
