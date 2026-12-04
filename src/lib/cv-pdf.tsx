import "server-only";
import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { MissionDetail } from "@/content/profile";
import type { Cv } from "./cv";
import { site } from "./site";

// Polices standard PDF (Helvetica) : jeu de caractères WinAnsi → on remplace le reste
const WIN_ANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
const clean = (s: string | undefined | null) =>
  (s ?? "")
    .replace(/ᵉ/g, "e")
    .replace(/↔/g, "<->")
    .replace(/[  ]/g, " ")
    .replace(/./gu, (c) => (c.charCodeAt(0) <= 0xff || WIN_ANSI_EXTRA.includes(c) ? c : ""));

const BRAND = "#2487c7";
const NAVY = "#192730";
const MUTED = "#5b6770";
const SIDE_W = 184; // ≈ 31 % d'une page A4 (595 pt)

const st = StyleSheet.create({
  // marges haute/basse sur la page → appliquées à chaque page lors des sauts
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#1f2a30",
    lineHeight: 1.35,
    paddingTop: 28,
    paddingBottom: 34,
    paddingLeft: SIDE_W,
  },
  side: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    width: SIDE_W,
    backgroundColor: NAVY,
    color: "#e6edf1",
    padding: 22,
    paddingTop: 28,
  },
  main: { paddingHorizontal: 26 },
  name: { fontSize: 19, fontFamily: "Helvetica-Bold", color: NAVY, lineHeight: 1.15 },
  headline: { fontSize: 11, color: BRAND, marginTop: 4, fontFamily: "Helvetica-Bold" },
  h2: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1.2,
    borderBottomColor: BRAND,
  },
  sideH2: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 5,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: BRAND,
  },
  sideText: { fontSize: 8.3, color: "#d3dde3", marginBottom: 2 },
  sideLabel: { fontSize: 8.3, fontFamily: "Helvetica-Bold", color: "#ffffff", marginTop: 4 },
  link: { color: "#8cc8ef", textDecoration: "none", fontSize: 8.3, marginBottom: 2 },
  summary: { marginTop: 8, color: "#33424b" },
  exp: { marginBottom: 8 },
  expHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  expTitle: { fontFamily: "Helvetica-Bold", fontSize: 10, color: NAVY },
  period: { fontSize: 8, color: MUTED },
  company: { color: BRAND, fontFamily: "Helvetica-Bold", fontSize: 9 },
  mission: { marginTop: 4, marginLeft: 8, paddingLeft: 6, borderLeftWidth: 1, borderLeftColor: "#c7d6df" },
  missionName: { fontFamily: "Helvetica-Bold", fontSize: 9, color: "#1f2a30" },
  small: { fontSize: 8.3, color: "#33424b" },
  meta: { fontSize: 7.8, color: MUTED },
  bullet: { flexDirection: "row", fontSize: 8.3, color: "#33424b" },
  stack: { fontSize: 7.8, color: BRAND, marginTop: 1.5 },
});

function Mission({ m, compact }: { m: MissionDetail; compact?: boolean }) {
  const meta = [m.period, m.location, m.platforms?.join(" / ")].filter(Boolean).join(" · ");
  return (
    <View style={compact ? st.mission : st.exp} wrap={false}>
      <View style={st.expHead}>
        <Text style={compact ? st.missionName : st.expTitle}>{clean(m.name)}</Text>
        {!compact && meta ? <Text style={st.period}>{clean(meta)}</Text> : null}
      </View>
      {m.role ? <Text style={st.meta}>{clean(m.role)}</Text> : null}
      <Text style={st.small}>{clean(m.text)}</Text>
      {(m.achievements ?? []).slice(0, 4).map((a) => (
        <View key={a} style={st.bullet}>
          <Text style={{ width: 8, color: BRAND }}>•</Text>
          <Text style={{ flex: 1 }}>{clean(a)}</Text>
        </View>
      ))}
      {m.outcome ? <Text style={[st.meta, { fontFamily: "Helvetica-Oblique" }]}>{clean(m.outcome)}</Text> : null}
      {m.badge ? <Text style={[st.meta, { color: "#c25e00" }]}>{clean(m.badge)}</Text> : null}
      <Text style={st.stack}>{clean(m.stack.join(" · "))}</Text>
    </View>
  );
}

export function CvDocument({ cv }: { cv: Cv }) {
  const { profile } = cv;
  const github = site.socials.find((s) => s.label === "GitHub")?.href;
  const linkedin = site.socials.find((s) => s.label === "LinkedIn")?.href;
  return (
    <Document title={`CV — ${site.name}`} author={site.name} subject={profile.headline} language="fr" creator={site.url}>
      <Page size="A4" style={st.page}>
        {/* Colonne latérale, répétée sur chaque page */}
        <View style={st.side} fixed>
          <Text style={st.sideH2}>Contact</Text>
          <Text style={st.sideText}>{site.location}</Text>
          <Link src={`mailto:${site.email}`} style={st.link}>
            {site.email}
          </Link>
          <Text style={st.sideText}>{site.phone}</Text>
          <Link src={site.url} style={st.link}>
            {site.url.replace(/^https?:\/\//, "")}
          </Link>
          {linkedin && (
            <Link src={linkedin} style={st.link}>
              LinkedIn
            </Link>
          )}
          {github && (
            <Link src={github} style={st.link}>
              {github.replace(/^https?:\/\//, "")}
            </Link>
          )}

          <Text style={st.sideH2}>Compétences</Text>
          {cv.skillGroups.map((g) => (
            <View key={g.title}>
              <Text style={st.sideLabel}>{clean(g.title)}</Text>
              <Text style={st.sideText}>{clean(g.skills.map((s) => s.name).join(", "))}</Text>
            </View>
          ))}
          {cv.badgeGroups.map((g) => (
            <View key={g.title}>
              <Text style={st.sideLabel}>{clean(g.title)}</Text>
              <Text style={st.sideText}>{clean(g.items.join(", "))}</Text>
            </View>
          ))}

          <Text style={st.sideH2}>Langues</Text>
          {profile.languages.map((l) => (
            <Text key={l.name} style={st.sideText}>
              {clean(`${l.name} : ${l.level}`)}
            </Text>
          ))}
        </View>

        <View style={st.main}>
          <Text style={st.name}>{clean(profile.fullName)}</Text>
          <Text style={st.headline}>{clean(`${profile.headline} · ${profile.yearsExperience}+ ans d'expérience`)}</Text>
          <Text style={st.summary}>{clean(profile.summary)}</Text>
          {profile.award && (
            <Text style={[st.meta, { color: "#c25e00", marginTop: 4 }]}>
              {clean(`${profile.award.label} (${profile.award.year}) — ${profile.award.project}`)}
            </Text>
          )}

          <Text style={st.h2}>Expériences professionnelles</Text>
          {cv.experiences.map((e) => (
            <View key={e.company} style={st.exp}>
              <View style={st.expHead} wrap={false}>
                <Text style={st.expTitle}>{clean(e.role)}</Text>
                <Text style={st.period}>{clean(e.period)}</Text>
              </View>
              <Text style={st.company}>{clean([e.company, e.place].filter(Boolean).join(" — "))}</Text>
              {e.summary ? <Text style={st.small}>{clean(e.summary)}</Text> : null}
              {e.stack?.length ? <Text style={st.stack}>{clean(e.stack.join(" · "))}</Text> : null}
              {(e.missions ?? []).map((m) => (
                <Mission key={m.name} m={m} compact />
              ))}
            </View>
          ))}

          <Text style={st.h2} break={false}>
            Projets freelance &amp; remote
          </Text>
          {cv.missions.map((m) => (
            <Mission key={m.name} m={m} />
          ))}

          <View wrap={false}>
            <Text style={st.h2}>Formation</Text>
            {cv.education.map((d) => (
              <View key={d.title} style={st.expHead} wrap={false}>
                <Text style={st.small}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>{clean(d.title)}</Text> — {clean(d.school)}
                </Text>
                <Text style={st.period}>{clean(d.years)}</Text>
              </View>
            ))}

            <Text style={st.h2}>Certifications</Text>
            {cv.certifications.map((c) => (
              <Text key={c.title} style={st.small}>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>{clean(c.title)}</Text> —{" "}
                {clean(`${c.issuer}${c.year ? `, ${c.year}` : ""}`)}
              </Text>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
