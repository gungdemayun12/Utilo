import type { CSSProperties, ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import {
  RESUME_LIMITS,
  resumeMetrics,
  type ResumeData,
  type ResumeDensity,
  type ResumeMargin,
  type ResumePaper,
  type ResumeAccent,
  type ResumeSectionKey,
  type ResumeTemplate,
} from "../../lib/pdf/resume";

export type CvStyleOptions = {
  template: ResumeTemplate;
  paper: ResumePaper;
  accent: ResumeAccent;
  density: ResumeDensity;
  margin: ResumeMargin;
  fontSize: number;
  sections: Record<ResumeSectionKey, boolean>;
};

type CvPreviewProps = {
  data: ResumeData;
  options: CvStyleOptions;
  photo: string | null;
};

const MUTED = "#6b675f";
const HAIRLINE = "#e2ddd2";

function splitBullets(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.replace(/^[\s\-*]+/, "").trim())
    .filter((line) => line.length > 0);
}

export function CvPreview({ data, options, photo }: CvPreviewProps) {
  const { t } = useLocale();
  const m = resumeMetrics(options);
  const scale = 100 / m.pageWidth;
  const pt = (value: number) => `${(value * scale).toFixed(3)}cqw`;
  const pageRatio = (m.pageHeight / m.pageWidth) * 100;
  const accent = m.accentHex;
  const serif = options.template === "klasik";
  const fontFamily = serif
    ? '"Instrument Serif", Georgia, serif'
    : '"Instrument Sans", ui-sans-serif, system-ui, sans-serif';

  const name = data.fullName.trim() || t("Nama Lengkap", "Full Name");
  const headline = data.headline.trim();
  const contact = [data.phone, data.email, data.city, data.link]
    .map((item) => item.trim())
    .filter(Boolean)
    .join("  ·  ");

  const experiences = data.experiences.filter(
    (item) => item.role.trim() || item.company.trim() || item.detail.trim(),
  );
  const educations = data.educations.filter(
    (item) => item.degree.trim() || item.school.trim() || item.note.trim(),
  );
  const languages = data.languages.filter((item) => item.name.trim());
  const certifications = data.certifications.filter((item) => item.name.trim());

  const sectionLabel = (label: string, overrideColor?: string) => {
    if (options.template === "elegan") {
      return (
        <div
          style={{
            marginTop: pt(m.sectionGap),
            display: "flex",
            alignItems: "center",
            gap: pt(8),
            backgroundColor: `${accent}1e`,
            borderRadius: pt(2),
            padding: `${pt(2.5)} ${pt(5)}`,
          }}
        >
          <span
            style={{
              fontSize: pt(m.section),
              letterSpacing: "0.11em",
              fontWeight: 600,
              textTransform: "uppercase" as const,
              color: overrideColor ?? accent,
              whiteSpace: "nowrap" as const,
            }}
          >
            {label}
          </span>
        </div>
      );
    }
    return (
      <div
        style={{
          marginTop: pt(m.sectionGap),
          display: "flex",
          alignItems: "center",
          gap: pt(8),
        }}
      >
        <span
          style={{
            fontSize: pt(m.section),
            letterSpacing: "0.11em",
            fontWeight: 600,
            textTransform: "uppercase" as const,
            color:
              overrideColor ??
              (options.template === "ringkas" ? "#1c1b18" : accent),
            whiteSpace: "nowrap" as const,
          }}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          style={{
            flex: 1,
            height: "1px",
            backgroundColor: options.template === "modern" ? HAIRLINE : accent,
            opacity: options.template === "modern" ? 1 : 0.35,
          }}
        />
      </div>
    );
  };

  const bulletList = (items: string[], textColor?: string) => (
    <ul style={{ marginTop: pt(3), display: "grid", gap: pt(1.6) }}>
      {items.map((item, index) => (
        <li key={`${index}-${item.slice(0, 12)}`} style={{ display: "flex", gap: pt(6) }}>
          <span
            aria-hidden="true"
            style={{
              marginTop: "0.62em",
              width: pt(2.8),
              height: pt(2.8),
              borderRadius: "9999px",
              backgroundColor: textColor ?? accent,
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: pt(m.body), lineHeight: m.leading, color: textColor ?? "#1c1b18" }}>{item}</span>
        </li>
      ))}
    </ul>
  );

  // ——— Two-column layout ———
  if (options.template === "dua-kolom") {
    const sidebarW = 32; // percent of content width
    const sidebarColor = accent;
    const sidebarFg = "#ffffff";
    const bodyFg = "#1c1b18";

    const sidebarSection = (label: string, children: ReactNode) => (
      <div style={{ marginTop: pt(m.sectionGap * 0.7) }}>
        <div
          style={{
            fontSize: pt(m.section * 0.9),
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase" as const,
            color: sidebarFg,
            borderBottom: `1px solid rgba(255,255,255,0.3)`,
            paddingBottom: pt(3),
            marginBottom: pt(5),
          }}
        >
          {label}
        </div>
        {children}
      </div>
    );

    const mainSection = (label: string, children: ReactNode) => (
      <div style={{ marginTop: pt(m.sectionGap) }}>
        <div
          style={{
            fontSize: pt(m.section),
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase" as const,
            color: accent,
            borderBottom: `1px solid ${accent}50`,
            paddingBottom: pt(3),
            marginBottom: pt(5),
          }}
        >
          {label}
        </div>
        {children}
      </div>
    );

    return (
      <figure className="min-w-0">
        <div style={{ containerType: "inline-size" }}>
          <div
            className="mx-auto w-full overflow-hidden rounded-[6px] border border-paper-300 bg-white shadow-card"
            style={{ minHeight: `${pageRatio}cqw`, fontFamily, color: bodyFg, display: "flex" } as CSSProperties}
          >
            {/* Sidebar */}
            <div
              style={{
                width: `${sidebarW}%`,
                backgroundColor: sidebarColor,
                flexShrink: 0,
                padding: pt(m.margin),
                display: "flex",
                flexDirection: "column",
                gap: 0,
              }}
            >
              {/* Photo */}
              {photo ? (
                <div style={{ marginBottom: pt(10), textAlign: "center" as const }}>
                  <img
                    src={photo}
                    alt=""
                    style={{
                      width: pt(m.photo),
                      height: pt(m.photo),
                      borderRadius: "9999px",
                      objectFit: "cover",
                      border: `2px solid rgba(255,255,255,0.4)`,
                      display: "inline-block",
                    }}
                  />
                </div>
              ) : null}

              {/* Contact */}
              {sidebarSection(t("Kontak", "Contact"), (
                <div style={{ fontSize: pt(m.body * 0.9), lineHeight: 1.5, color: sidebarFg, opacity: 0.9 }}>
                  {[data.phone, data.email, data.city, data.link].filter(Boolean).map((item, i) => (
                    <div key={i} style={{ marginBottom: pt(2) }}>{item}</div>
                  ))}
                </div>
              ))}

              {/* Skills */}
              {options.sections.skills && data.skills.trim() ?
                sidebarSection(t("Keahlian", "Skills"), (
                  <div style={{ fontSize: pt(m.body * 0.9), lineHeight: 1.5, color: sidebarFg, opacity: 0.88 }}>
                    {data.skills.trim()}
                  </div>
                )) : null}

              {/* Languages */}
              {options.sections.languages && languages.length > 0 ?
                sidebarSection(t("Bahasa", "Languages"), (
                  <div style={{ fontSize: pt(m.body * 0.9), lineHeight: 1.6, color: sidebarFg, opacity: 0.9 }}>
                    {languages.slice(0, RESUME_LIMITS.language).map((item, i) => {
                      const level = item.level.trim();
                      return (
                        <div key={i}>
                          {item.name.trim()}{level ? ` (${level})` : ""}
                        </div>
                      );
                    })}
                  </div>
                )) : null}

              {/* Certifications in sidebar */}
              {options.sections.certifications && certifications.length > 0 ?
                sidebarSection(t("Sertifikasi", "Certifications"), (
                  <div style={{ fontSize: pt(m.body * 0.88), lineHeight: 1.5, color: sidebarFg, opacity: 0.88 }}>
                    {certifications.slice(0, RESUME_LIMITS.certification).map((item, i) => (
                      <div key={i} style={{ marginBottom: pt(3) }}>
                        <div style={{ fontWeight: 600 }}>{item.name.trim()}</div>
                        {item.issuer.trim() ? <div style={{ opacity: 0.75 }}>{item.issuer.trim()}</div> : null}
                      </div>
                    ))}
                  </div>
                )) : null}
            </div>

            {/* Main content */}
            <div style={{ flex: 1, minWidth: 0, padding: pt(m.margin), paddingLeft: pt(m.margin * 0.8) }}>
              {/* Name + headline header */}
              <div style={{ marginBottom: pt(8) }}>
                <p
                  style={{
                    fontSize: pt(m.name),
                    lineHeight: 1.04,
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                    color: data.fullName.trim() ? "#1c1b18" : "#a8a196",
                    overflowWrap: "anywhere" as const,
                  }}
                >
                  {name}
                </p>
                {headline ? (
                  <p style={{ marginTop: pt(4), fontSize: pt(m.headline), color: accent, lineHeight: 1.3 }}>
                    {headline}
                  </p>
                ) : null}
                <div
                  aria-hidden="true"
                  style={{
                    marginTop: pt(8),
                    height: "2px",
                    backgroundColor: accent,
                    width: "40%",
                  }}
                />
              </div>

              {/* Summary */}
              {options.sections.summary && data.summary.trim() ? mainSection(t("Tentang Saya", "About Me"), (
                <p style={{ fontSize: pt(m.body), lineHeight: m.leading }}>{data.summary.trim()}</p>
              )) : null}

              {/* Experience */}
              {options.sections.experience && experiences.length > 0 ? mainSection(t("Pengalaman", "Experience"), (
                <div>
                  {experiences.slice(0, RESUME_LIMITS.experience).map((item, index) => (
                    <div key={`exp-${index}`} style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: pt(8), alignItems: "baseline" }}>
                        <p style={{ fontSize: pt(m.entry), fontWeight: 700, lineHeight: 1.2 }}>
                          {item.role.trim() || t("Posisi", "Role")}
                        </p>
                        {item.period.trim() ? <p style={{ fontSize: pt(m.meta), color: MUTED, whiteSpace: "nowrap" as const }}>{item.period}</p> : null}
                      </div>
                      {item.company.trim() ? <p style={{ fontSize: pt(m.meta), fontStyle: "italic", color: MUTED }}>{item.company}</p> : null}
                      {item.detail.trim() ? bulletList(splitBullets(item.detail)) : null}
                    </div>
                  ))}
                </div>
              )) : null}

              {/* Education */}
              {options.sections.education && educations.length > 0 ? mainSection(t("Pendidikan", "Education"), (
                <div>
                  {educations.slice(0, RESUME_LIMITS.education).map((item, index) => (
                    <div key={`edu-${index}`} style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: pt(8), alignItems: "baseline" }}>
                        <p style={{ fontSize: pt(m.entry), fontWeight: 700, lineHeight: 1.2 }}>
                          {item.degree.trim() || t("Jurusan", "Degree")}
                        </p>
                        {item.period.trim() ? <p style={{ fontSize: pt(m.meta), color: MUTED, whiteSpace: "nowrap" as const }}>{item.period}</p> : null}
                      </div>
                      {item.school.trim() ? <p style={{ fontSize: pt(m.meta), fontStyle: "italic", color: MUTED }}>{item.school}</p> : null}
                      {item.note.trim() ? <p style={{ marginTop: pt(1.5), fontSize: pt(m.body * 0.96), lineHeight: m.leading }}>{item.note}</p> : null}
                    </div>
                  ))}
                </div>
              )) : null}
            </div>
          </div>
        </div>
        <figcaption className="mt-3 flex items-start justify-between gap-3 text-[11px] leading-relaxed text-paper-600">
          <span>
            {t(
              "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti terlihat setelah PDF dibuat.",
              "The preview follows the paper width. Exact page count appears once the PDF is built.",
            )}
          </span>
          <span className="num shrink-0 text-paper-500">
            {options.paper === "f4" ? "F4" : options.paper === "letter" ? "Letter" : "A4"}
          </span>
        </figcaption>
      </figure>
    );
  }

  // ——— Elegan layout ———
  if (options.template === "elegan") {
    const bandH = `${(m.name * 1.6 + m.margin) * scale}cqw`;
    return (
      <figure className="min-w-0">
        <div style={{ containerType: "inline-size" }}>
          <div
            className="mx-auto w-full overflow-hidden rounded-[6px] border border-paper-300 bg-white shadow-card"
            style={{ minHeight: `${pageRatio}cqw`, fontFamily, color: "#1c1b18" } as CSSProperties}
          >
            {/* Colored band header */}
            <div
              style={{
                backgroundColor: accent,
                padding: pt(m.margin),
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: pt(18),
                minHeight: bandH,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: pt(m.name),
                    lineHeight: 1.04,
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                    color: data.fullName.trim() ? "#ffffff" : "rgba(255,255,255,0.5)",
                    overflowWrap: "anywhere" as const,
                  }}
                >
                  {name}
                </p>
                {headline ? (
                  <p style={{ marginTop: pt(4), fontSize: pt(m.headline), lineHeight: 1.25, color: "rgba(255,255,255,0.85)" }}>
                    {headline}
                  </p>
                ) : null}
                <p
                  style={{
                    marginTop: pt(5),
                    fontSize: pt(m.contact),
                    lineHeight: 1.4,
                    color: contact ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.4)",
                    overflowWrap: "anywhere" as const,
                  }}
                >
                  {contact || t("email · telepon · kota", "email · phone · city")}
                </p>
              </div>
              {photo ? (
                <img
                  src={photo}
                  alt=""
                  style={{
                    width: pt(m.photo),
                    height: pt(m.photo),
                    borderRadius: "9999px",
                    objectFit: "cover",
                    flexShrink: 0,
                    border: "2px solid rgba(255,255,255,0.4)",
                  }}
                />
              ) : null}
            </div>

            {/* Body */}
            <div style={{ padding: `${pt(m.margin * 0.6)} ${pt(m.margin)} ${pt(m.margin)}` }}>
              {options.sections.summary && data.summary.trim() ? (
                <section>
                  {sectionLabel(t("Ringkasan", "Summary"))}
                  <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>{data.summary.trim()}</p>
                </section>
              ) : null}

              {options.sections.experience && experiences.length > 0 ? (
                <section>
                  {sectionLabel(t("Pengalaman", "Experience"))}
                  <div style={{ marginTop: pt(4) }}>
                    {experiences.slice(0, RESUME_LIMITS.experience).map((item, index) => (
                      <div key={`exp-${index}`} style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: pt(10) }}>
                          <p style={{ fontSize: pt(m.entry), fontWeight: 700, lineHeight: 1.2 }}>{item.role.trim() || t("Posisi", "Role")}</p>
                          {item.period.trim() ? <p style={{ fontSize: pt(m.meta), color: MUTED, whiteSpace: "nowrap" as const }}>{item.period}</p> : null}
                        </div>
                        {item.company.trim() ? <p style={{ fontSize: pt(m.meta), fontStyle: "italic", color: MUTED }}>{item.company}</p> : null}
                        {item.detail.trim() ? bulletList(splitBullets(item.detail)) : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {options.sections.education && educations.length > 0 ? (
                <section>
                  {sectionLabel(t("Pendidikan", "Education"))}
                  <div style={{ marginTop: pt(4) }}>
                    {educations.slice(0, RESUME_LIMITS.education).map((item, index) => (
                      <div key={`edu-${index}`} style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: pt(10) }}>
                          <p style={{ fontSize: pt(m.entry), fontWeight: 700, lineHeight: 1.2 }}>{item.degree.trim() || t("Jurusan", "Degree")}</p>
                          {item.period.trim() ? <p style={{ fontSize: pt(m.meta), color: MUTED, whiteSpace: "nowrap" as const }}>{item.period}</p> : null}
                        </div>
                        {item.school.trim() ? <p style={{ fontSize: pt(m.meta), fontStyle: "italic", color: MUTED }}>{item.school}</p> : null}
                        {item.note.trim() ? <p style={{ marginTop: pt(1.5), fontSize: pt(m.body * 0.96), lineHeight: m.leading }}>{item.note}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {options.sections.skills && data.skills.trim() ? (
                <section>
                  {sectionLabel(t("Keahlian", "Skills"))}
                  <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>{data.skills.trim()}</p>
                </section>
              ) : null}

              {options.sections.languages && languages.length > 0 ? (
                <section>
                  {sectionLabel(t("Bahasa", "Languages"))}
                  <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>
                    {languages.slice(0, RESUME_LIMITS.language).map((item) => {
                      const level = item.level.trim();
                      return level ? `${item.name.trim()} (${level})` : item.name.trim();
                    }).join("  ·  ")}
                  </p>
                </section>
              ) : null}

              {options.sections.certifications && certifications.length > 0 ? (
                <section>
                  {sectionLabel(t("Sertifikasi", "Certifications"))}
                  {bulletList(certifications.slice(0, RESUME_LIMITS.certification).map((item) => {
                    const suffix = [item.issuer.trim(), item.year.trim()].filter(Boolean).join(", ");
                    return suffix ? `${item.name.trim()} - ${suffix}` : item.name.trim();
                  }))}
                </section>
              ) : null}
            </div>
          </div>
        </div>
        <figcaption className="mt-3 flex items-start justify-between gap-3 text-[11px] leading-relaxed text-paper-600">
          <span>
            {t(
              "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti terlihat setelah PDF dibuat.",
              "The preview follows the paper width. Exact page count appears once the PDF is built.",
            )}
          </span>
          <span className="num shrink-0 text-paper-500">
            {options.paper === "f4" ? "F4" : options.paper === "letter" ? "Letter" : "A4"}
          </span>
        </figcaption>
      </figure>
    );
  }

  // ——— Standard (modern / klasik / ringkas) layout ———
  return (
    <figure className="min-w-0">
      <div style={{ containerType: "inline-size" }}>
        <div
          className="mx-auto w-full overflow-hidden rounded-[6px] border border-paper-300 bg-white shadow-card"
          style={
            {
              minHeight: `${pageRatio}cqw`,
              padding: pt(m.margin),
              fontFamily,
              color: "#1c1b18",
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--page) - 1px), rgba(28,27,24,0.10) calc(var(--page) - 1px), rgba(28,27,24,0.10) var(--page))",
              backgroundOrigin: "border-box",
              backgroundClip: "border-box",
              "--page": `${pageRatio}cqw`,
            } as CSSProperties
          }
        >
          <header
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: pt(18),
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <p
                style={{
                  fontSize: pt(m.name),
                  lineHeight: 1.04,
                  fontWeight: serif ? 500 : 700,
                  letterSpacing: "-0.01em",
                  overflowWrap: "anywhere",
                  color: data.fullName.trim() ? "#1c1b18" : "#a8a196",
                }}
              >
                {name}
              </p>
              {headline ? (
                <p
                  style={{
                    marginTop: pt(4),
                    fontSize: pt(m.headline),
                    lineHeight: 1.25,
                    color: accent,
                  }}
                >
                  {headline}
                </p>
              ) : null}
              <p
                style={{
                  marginTop: pt(5),
                  fontSize: pt(m.contact),
                  lineHeight: 1.4,
                  color: contact ? MUTED : "#a8a196",
                  overflowWrap: "anywhere",
                }}
              >
                {contact || t("email · telepon · kota", "email · phone · city")}
              </p>
            </div>

            {photo ? (
              <img
                src={photo}
                alt=""
                style={{
                  width: pt(m.photo),
                  height: pt(m.photo),
                  borderRadius: "9999px",
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
            ) : null}
          </header>

          <div
            aria-hidden="true"
            style={{
              marginTop: pt(10),
              height: options.template === "modern" ? pt(1.4) : "1px",
              backgroundColor:
                options.template === "klasik" ? HAIRLINE : accent,
              opacity: options.template === "klasik" ? 1 : 0.85,
            }}
          />

          {options.sections.summary && data.summary.trim() ? (
            <section>
              {sectionLabel(t("Ringkasan", "Summary"))}
              <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>
                {data.summary.trim()}
              </p>
            </section>
          ) : null}

          {options.sections.experience && experiences.length > 0 ? (
            <section>
              {sectionLabel(t("Pengalaman", "Experience"))}
              <div style={{ marginTop: pt(4) }}>
                {experiences.slice(0, RESUME_LIMITS.experience).map((item, index) => (
                  <div
                    key={`exp-${index}`}
                    style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: pt(10),
                      }}
                    >
                      <p
                        style={{
                          fontSize: pt(m.entry),
                          fontWeight: 700,
                          lineHeight: 1.2,
                        }}
                      >
                        {item.role.trim() || t("Posisi", "Role")}
                      </p>
                      {item.period.trim() ? (
                        <p
                          style={{
                            fontSize: pt(m.meta),
                            color: MUTED,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.period}
                        </p>
                      ) : null}
                    </div>
                    {item.company.trim() ? (
                      <p
                        style={{
                          fontSize: pt(m.meta),
                          fontStyle: "italic",
                          color: MUTED,
                          lineHeight: 1.35,
                        }}
                      >
                        {item.company}
                      </p>
                    ) : null}
                    {item.detail.trim() ? bulletList(splitBullets(item.detail)) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {options.sections.education && educations.length > 0 ? (
            <section>
              {sectionLabel(t("Pendidikan", "Education"))}
              <div style={{ marginTop: pt(4) }}>
                {educations.slice(0, RESUME_LIMITS.education).map((item, index) => (
                  <div
                    key={`edu-${index}`}
                    style={{ marginTop: index === 0 ? 0 : pt(m.entryGap) }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: pt(10),
                      }}
                    >
                      <p
                        style={{
                          fontSize: pt(m.entry),
                          fontWeight: 700,
                          lineHeight: 1.2,
                        }}
                      >
                        {item.degree.trim() || t("Jurusan", "Degree")}
                      </p>
                      {item.period.trim() ? (
                        <p
                          style={{
                            fontSize: pt(m.meta),
                            color: MUTED,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.period}
                        </p>
                      ) : null}
                    </div>
                    {item.school.trim() ? (
                      <p
                        style={{
                          fontSize: pt(m.meta),
                          fontStyle: "italic",
                          color: MUTED,
                        }}
                      >
                        {item.school}
                      </p>
                    ) : null}
                    {item.note.trim() ? (
                      <p
                        style={{
                          marginTop: pt(1.5),
                          fontSize: pt(m.body * 0.96),
                          lineHeight: m.leading,
                        }}
                      >
                        {item.note}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {options.sections.skills && data.skills.trim() ? (
            <section>
              {sectionLabel(t("Keahlian", "Skills"))}
              <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>
                {data.skills.trim()}
              </p>
            </section>
          ) : null}

          {options.sections.languages && languages.length > 0 ? (
            <section>
              {sectionLabel(t("Bahasa", "Languages"))}
              <p style={{ marginTop: pt(4), fontSize: pt(m.body), lineHeight: m.leading }}>
                {languages
                  .slice(0, RESUME_LIMITS.language)
                  .map((item) => {
                    const level = item.level.trim();
                    return level ? `${item.name.trim()} (${level})` : item.name.trim();
                  })
                  .join("  ·  ")}
              </p>
            </section>
          ) : null}

          {options.sections.certifications && certifications.length > 0 ? (
            <section>
              {sectionLabel(t("Sertifikasi", "Certifications"))}
              {bulletList(
                certifications
                  .slice(0, RESUME_LIMITS.certification)
                  .map((item) => {
                    const suffix = [item.issuer.trim(), item.year.trim()]
                      .filter(Boolean)
                      .join(", ");
                    return suffix ? `${item.name.trim()} - ${suffix}` : item.name.trim();
                  }),
              )}
            </section>
          ) : null}
        </div>
      </div>

      <figcaption className="mt-3 flex items-start justify-between gap-3 text-[11px] leading-relaxed text-paper-600">
        <span>
          {t(
            "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti terlihat setelah PDF dibuat.",
            "The preview follows the paper width. Exact page count appears once the PDF is built.",
          )}
        </span>
        <span className="num shrink-0 text-paper-500">
          {options.paper === "f4" ? "F4" : options.paper === "letter" ? "Letter" : "A4"}
        </span>
      </figcaption>
    </figure>
  );
}
