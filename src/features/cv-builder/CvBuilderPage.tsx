import { ImagePlus, Info, Maximize2, Trash2, Wand2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import { ResultCard } from "../../components/tools/ResultCard";
import { SettingsFallbackButton, SettingsSheet } from "../../components/tools/SettingsSheet";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
import { closeWorkbenchSheet } from "../../components/tools/workbenchSheet";
import { WorkbenchNote } from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import {
  Field,
  Fieldset,
  RadioChips,
  TextInput,
  controlClass,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import { sanitizeFileName } from "../../lib/format/names";
import { preparePortrait, portraitToCirclePng } from "../../lib/image/avatar";
import {
  RESUME_LIMITS,
  buildResume,
  emptyResume,
  type ResumeAccent,
  type ResumeCertification,
  type ResumeData,
  type ResumeDensity,
  type ResumeEducation,
  type ResumeExperience,
  type ResumeLanguage,
  type ResumeMargin,
  type ResumePaper,
  type ResumeSectionKey,
  type ResumeTemplate,
} from "../../lib/pdf/resume";
import type { ResultFile } from "../../lib/types";
import { CvPreview, type CvStyleOptions } from "./CvPreview";

type CvDraft = {
  data: ResumeData;
  photo: string | null;
  style: CvStyleOptions;
};

const SECTION_KEYS: ResumeSectionKey[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "certifications",
];

function defaultDraft(): CvDraft {
  return {
    data: emptyResume(),
    photo: null,
    style: {
      template: "modern",
      paper: "a4",
      accent: "hijau",
      density: "normal",
      margin: "normal",
      fontSize: 10,
      sections: {
        summary: true,
        experience: true,
        education: true,
        skills: true,
        languages: true,
        certifications: true,
      },
    },
  };
}

function normalizeDraft(value: unknown): CvDraft {
  const base = defaultDraft();
  if (!value || typeof value !== "object") return base;

  const stored = value as Partial<CvDraft>;
  const data = stored.data ?? {};
  const style = (stored.style ?? {}) as Partial<CvStyleOptions>;

  return {
    data: { ...base.data, ...data },
    photo: typeof stored.photo === "string" && stored.photo ? stored.photo : null,
    style: {
      ...base.style,
      ...style,
      sections: { ...base.style.sections, ...(style.sections ?? {}) },
    },
  };
}

function updateItem<T>(list: T[], index: number, next: Partial<T>): T[] {
  return list.map((item, current) =>
    current === index ? { ...item, ...next } : item,
  );
}

const TEMPLATE_OPTIONS: { value: ResumeTemplate; label: string }[] = [
  { value: "modern", label: "Modern" },
  { value: "klasik", label: "Klasik" },
  { value: "ringkas", label: "Ringkas" },
  { value: "dua-kolom", label: "Dua Kolom" },
  { value: "elegan", label: "Elegan" },
];

const ACCENT_OPTIONS: { value: ResumeAccent; label: string; hex: string }[] = [
  { value: "hijau", label: "Hijau", hex: "#0f6b4a" },
  { value: "biru", label: "Biru", hex: "#1e3a5f" },
  { value: "marun", label: "Marun", hex: "#7a2b2b" },
  { value: "tinta", label: "Tinta", hex: "#1c1b18" },
];

const PAPER_OPTIONS: { value: ResumePaper; label: string }[] = [
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

const MARGIN_OPTIONS: { value: ResumeMargin; label: string }[] = [
  { value: "sempit", label: "Sempit" },
  { value: "normal", label: "Normal" },
  { value: "lebar", label: "Lebar" },
];

const DENSITY_OPTIONS: { value: ResumeDensity; label: string }[] = [
  { value: "rapat", label: "Rapat" },
  { value: "normal", label: "Normal" },
  { value: "longgar", label: "Longgar" },
];

const SIZE_OPTIONS = [
  { value: "9.5", label: "9,5" },
  { value: "10", label: "10" },
  { value: "10.5", label: "10,5" },
  { value: "11", label: "11" },
];

function Panel({
  title,
  description,
  children,
  aside,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-paper-900">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-[60ch] text-xs leading-relaxed text-paper-600">
              {description}
            </p>
          ) : null}
        </div>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className={[
        "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control border px-3 text-sm transition-colors duration-150",
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
        checked
          ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
          : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
      ].join(" ")}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="checkbox-ink h-4 w-4 shrink-0"
      />
      <span className="text-[13px]">{label}</span>
    </label>
  );
}

export function CvBuilderPage() {
  const { locale, t } = useLocale();
  const tool = getTool("cv-builder", locale);
  const job = useJob<ResultFile>();

  useEffect(() => {
    if (job.result) closeWorkbenchSheet();
  }, [job.result]);

  const [stored, setStored] = useStoredState<CvDraft>(
    "utilo:cv:draft",
    defaultDraft(),
  );
  const draft = useMemo(() => normalizeDraft(stored), [stored]);

  const [photoError, setPhotoError] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const previewDialogRef = useRef<HTMLDialogElement>(null);

  const processing = job.isProcessing;
  const nameReady = draft.data.fullName.trim().length > 0;
  const disabled = processing || !nameReady;

  function patch(updater: (current: CvDraft) => CvDraft) {
    setStored((current) => updater(normalizeDraft(current)));
    if (job.result) job.reset();
  }

  function setField<K extends keyof ResumeData>(key: K, value: ResumeData[K]) {
    patch((current) => ({ ...current, data: { ...current.data, [key]: value } }));
  }

  function setStyle<K extends keyof CvStyleOptions>(
    key: K,
    value: CvStyleOptions[K],
  ) {
    patch((current) => ({
      ...current,
      style: { ...current.style, [key]: value },
    }));
  }

  function setExperience(
    index: number,
    field: keyof ResumeExperience,
    value: string,
  ) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        experiences: updateItem(current.data.experiences, index, { [field]: value }),
      },
    }));
  }

  function setEducation(
    index: number,
    field: keyof ResumeEducation,
    value: string,
  ) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        educations: updateItem(current.data.educations, index, { [field]: value }),
      },
    }));
  }

  function setLanguage(index: number, field: keyof ResumeLanguage, value: string) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        languages: updateItem(current.data.languages, index, { [field]: value }),
      },
    }));
  }

  function setCertification(
    index: number,
    field: keyof ResumeCertification,
    value: string,
  ) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        certifications: updateItem(current.data.certifications, index, {
          [field]: value,
        }),
      },
    }));
  }

  async function handlePhoto(files: FileList | null) {
    const file = files?.[0];
    setPhotoError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError(t("File bukan gambar.", "The file is not an image."));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setPhotoError(t("Foto maksimal 8 MB.", "Photo limit is 8 MB."));
      return;
    }

    try {
      const dataUrl = await preparePortrait(file);
      patch((current) => ({ ...current, photo: dataUrl }));
    } catch {
      setPhotoError(
        t("Foto tidak bisa dibaca. Coba file lain.", "The photo could not be read. Try another file."),
      );
    }
  }

  function handleResetDraft() {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    setStored(defaultDraft());
    setResetArmed(false);
    setPhotoError(null);
    job.reset();
  }

  function handleBuild() {
    if (disabled) return;

    void job.run(async (signal, report) => {
      const png = draft.photo
        ? await portraitToCirclePng(draft.photo)
        : null;

      const result = await buildResume(
        draft.data,
        {
          ...draft.style,
          photo: png ? { png } : null,
          signal,
        },
        report,
      );

      const name = draft.data.fullName.trim();
      const templateLabel =
        draft.style.template === "klasik"
          ? t("Klasik", "Classic")
          : draft.style.template === "ringkas"
            ? t("Ringkas", "Compact")
            : draft.style.template === "dua-kolom"
              ? t("Dua Kolom", "Two Column")
              : draft.style.template === "elegan"
                ? t("Elegan", "Elegant")
                : t("Modern", "Modern");

      return {
        name: sanitizeFileName(`${name} - CV.pdf`),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman, template ${templateLabel}${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} karakter disederhanakan` : ""}.`,
          `${formatCount(result.pages)} pages, ${templateLabel} template${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} characters simplified` : ""}.`,
        ),
      } satisfies ResultFile;
    });
  }

  const activeSections = SECTION_KEYS.filter(
    (key) => draft.style.sections[key],
  ).length;

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4 md:space-y-5">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-start lg:gap-x-8 lg:gap-y-5">
          <SettingsSheet previewSelector="#pratinjau-cv">
            <section className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-medium text-paper-900">
                {t("Tampilan CV", "Resume style")}
              </h2>
              <p className="mt-1 max-w-[62ch] text-xs leading-relaxed text-paper-600">
                {t(
                  "Pilih template, warna aksen, dan kerapatan isi. Pratinjau di samping mengikuti pilihan ini.",
                  "Pick a template, accent colour, and content density. The preview follows these choices.",
                )}
              </p>
            </div>
            <a
              href="#pratinjau-cv"
              className="link-quiet inline-flex min-h-8 items-center text-sm lg:hidden"
            >
              {t("Lihat pratinjau", "See preview")}
            </a>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Fieldset legend={t("Template", "Template")}>
              <RadioChips
                name="cv-template"
                label={t("Template CV", "Resume template")}
                value={draft.style.template}
                options={TEMPLATE_OPTIONS}
                onChange={(value) => setStyle("template", value as ResumeTemplate)}
              />
            </Fieldset>

            <Fieldset legend={t("Ukuran kertas", "Paper size")}>
              <RadioChips
                name="cv-paper"
                label={t("Ukuran kertas", "Paper size")}
                value={draft.style.paper}
                options={PAPER_OPTIONS}
                onChange={(value) => setStyle("paper", value as ResumePaper)}
              />
            </Fieldset>

            <Fieldset legend={t("Margin", "Margin")}>
              <RadioChips
                name="cv-margin"
                label={t("Besar margin", "Margin size")}
                value={draft.style.margin}
                options={MARGIN_OPTIONS}
                onChange={(value) => setStyle("margin", value as ResumeMargin)}
              />
            </Fieldset>

            <Fieldset legend={t("Kerapatan", "Density")}>
              <RadioChips
                name="cv-density"
                label={t("Kerapatan isi", "Content density")}
                value={draft.style.density}
                options={DENSITY_OPTIONS}
                onChange={(value) => setStyle("density", value as ResumeDensity)}
              />
            </Fieldset>

            <Fieldset legend={t("Ukuran huruf", "Font size")}>
              <RadioChips
                name="cv-size"
                label={t("Ukuran huruf isi", "Body font size")}
                value={String(draft.style.fontSize)}
                options={SIZE_OPTIONS}
                onChange={(value) => setStyle("fontSize", Number(value))}
              />
            </Fieldset>

            <Fieldset
              legend={t("Warna aksen", "Accent colour")}
              className="sm:col-span-2 lg:col-span-3"
            >
              <div
                role="radiogroup"
                aria-label={t("Warna aksen", "Accent colour")}
                className="flex flex-wrap gap-2"
              >
                {ACCENT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={[
                      "relative flex h-11 cursor-pointer items-center gap-2 rounded-control border px-3 text-sm transition-colors",
                      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
                      draft.style.accent === option.value
                        ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
                        : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="cv-accent"
                      value={option.value}
                      checked={draft.style.accent === option.value}
                      onChange={() => setStyle("accent", option.value)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: option.hex }}
                    />
                    <span className="num text-[13px]">{option.label}</span>
                  </label>
                ))}
              </div>
            </Fieldset>
          </div>

          <div className="mt-4 border-t border-paper-200 pt-4">
            <Fieldset
              legend={t("Bagian yang ditampilkan", "Visible sections")}
              hint={t(
                "Matikan bagian yang belum kamu isi agar CV tetap ringkas.",
                "Turn off sections you have not filled in to keep the resume tight.",
              )}
            >
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SECTION_KEYS.map((key) => (
                  <Toggle
                    key={key}
                    id={`cv-section-${key}`}
                    label={
                      key === "summary"
                        ? t("Ringkasan", "Summary")
                        : key === "experience"
                          ? t("Pengalaman", "Experience")
                          : key === "education"
                            ? t("Pendidikan", "Education")
                            : key === "skills"
                              ? t("Keahlian", "Skills")
                              : key === "languages"
                                ? t("Bahasa", "Languages")
                                : t("Sertifikasi", "Certifications")
                    }
                    checked={draft.style.sections[key]}
                    onChange={(checked) =>
                      setStyle("sections", {
                        ...draft.style.sections,
                        [key]: checked,
                      })
                    }
                  />
                ))}
              </div>
            </Fieldset>
          </div>
            </section>

            <div className="min-w-0 space-y-4 lg:col-span-1 lg:row-start-2">
            <Panel
              title={t("Data diri", "Personal details")}
              description={t(
                "Nama dan kontak tampil di bagian atas CV. Cukup isi yang ingin kamu tampilkan.",
                "Your name and contact details appear at the top of the resume. Fill in only what you want to show.",
              )}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="cv-name" label={t("Nama lengkap", "Full name")}>
                  <TextInput
                    id="cv-name"
                    value={draft.data.fullName}
                    maxLength={60}
                    onChange={(event) => setField("fullName", event.target.value)}
                    placeholder={t("Budi Santoso", "Alex Morgan")}
                    autoComplete="name"
                    disabled={processing}
                  />
                </Field>

                <Field
                  id="cv-headline"
                  label={t("Posisi atau bidang", "Role or field")}
                  hint={t(
                    "Contoh: Staf Administrasi, Frontend Developer.",
                    "Example: Administrative Assistant, Frontend Developer.",
                  )}
                >
                  <TextInput
                    id="cv-headline"
                    value={draft.data.headline}
                    maxLength={70}
                    onChange={(event) => setField("headline", event.target.value)}
                    placeholder={t("Staf Administrasi", "Administrative Assistant")}
                    disabled={processing}
                  />
                </Field>

                <Field id="cv-email" label={t("Email", "Email")}>
                  <TextInput
                    id="cv-email"
                    type="email"
                    value={draft.data.email}
                    maxLength={80}
                    onChange={(event) => setField("email", event.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    disabled={processing}
                  />
                </Field>

                <Field id="cv-phone" label={t("Telepon", "Phone")}>
                  <TextInput
                    id="cv-phone"
                    type="tel"
                    value={draft.data.phone}
                    maxLength={30}
                    onChange={(event) => setField("phone", event.target.value)}
                    placeholder="0812 3456 7890"
                    autoComplete="tel"
                    disabled={processing}
                  />
                </Field>

                <Field id="cv-city" label={t("Kota", "City")}>
                  <TextInput
                    id="cv-city"
                    value={draft.data.city}
                    maxLength={40}
                    onChange={(event) => setField("city", event.target.value)}
                    placeholder={t("Jakarta", "Jakarta")}
                    autoComplete="address-level2"
                    disabled={processing}
                  />
                </Field>

                <Field
                  id="cv-link"
                  label={t("Tautan", "Link")}
                  hint={t(
                    "LinkedIn, portofolio, atau situs pribadi.",
                    "LinkedIn, portfolio, or personal site.",
                  )}
                >
                  <TextInput
                    id="cv-link"
                    value={draft.data.link}
                    maxLength={90}
                    onChange={(event) => setField("link", event.target.value)}
                    placeholder="linkedin.com/in/nama"
                    disabled={processing}
                  />
                </Field>
              </div>

              <div className="mt-4 border-t border-paper-200 pt-4">
                <p className="text-sm font-medium text-paper-900">
                  {t("Foto (opsional)", "Photo (optional)")}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-paper-300 bg-paper-100">
                    {draft.photo ? (
                      <img
                        src={draft.photo}
                        alt={t("Foto profil", "Profile photo")}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus
                        className="h-5 w-5 text-paper-500"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <input
                      ref={photoRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(event) => {
                        void handlePhoto(event.target.files);
                        event.target.value = "";
                      }}
                      aria-label={t("Pilih foto profil", "Choose profile photo")}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => photoRef.current?.click()}
                        disabled={processing}
                      >
                        {draft.photo
                          ? t("Ganti foto", "Replace photo")
                          : t("Pilih foto", "Choose photo")}
                      </Button>
                      {draft.photo ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            patch((current) => ({ ...current, photo: null }))
                          }
                          disabled={processing}
                        >
                          {t("Hapus foto", "Remove photo")}
                        </Button>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-paper-600">
                      {t(
                        "JPG, PNG, atau WebP. Foto dipotong bulat dan ikut tersimpan dalam draf.",
                        "JPG, PNG, or WebP. The photo is cropped into a circle and saved with the draft.",
                      )}
                    </p>
                  </div>
                </div>

                {photoError ? (
                  <div className="mt-3">
                    <Alert tone="warning" title={t("Foto tidak dipakai", "Photo not used")}>
                      {photoError}
                    </Alert>
                  </div>
                ) : null}
              </div>
            </Panel>

            <Panel
              title={t("Ringkasan", "Summary")}
              description={t(
                "Dua sampai empat kalimat tentang pengalaman dan hal yang kamu kuat di bidangnya.",
                "Two to four sentences about your experience and what you do best.",
              )}
            >
              <label htmlFor="cv-summary" className="sr-only">
                {t("Ringkasan", "Summary")}
              </label>
              <textarea
                id="cv-summary"
                value={draft.data.summary}
                rows={4}
                maxLength={RESUME_LIMITS.summary}
                onChange={(event) => setField("summary", event.target.value)}
                placeholder={t(
                  "Staf administrasi dengan 4 tahun pengalaman mengelola dokumen, jadwal, dan laporan bulanan. Teliti, terbiasa bekerja dengan tenggat ketat, dan nyaman memakai spreadsheet.",
                  "Administrative assistant with 4 years managing documents, schedules, and monthly reports. Detail-oriented, comfortable with tight deadlines and spreadsheets.",
                )}
                disabled={processing}
                className={`${controlClass} min-h-[112px] resize-y py-2 leading-relaxed`}
              />
              <p className="num mt-2 text-[11px] text-paper-600">
                {formatCount(draft.data.summary.length)} /{" "}
                {formatCount(RESUME_LIMITS.summary)}
              </p>
            </Panel>

            <Panel
              title={t("Pengalaman kerja", "Work experience")}
              description={t(
                "Tulis satu pencapaian per baris. Utilo mengubah setiap baris menjadi poin terpisah.",
                "Write one achievement per line. Utilo turns each line into a separate bullet.",
              )}
              aside={
                <span className="num text-[11px] text-paper-500">
                  {draft.data.experiences.length} / {RESUME_LIMITS.experience}
                </span>
              }
            >
              <div className="space-y-3">
                {draft.data.experiences.map((item, index) => (
                  <div
                    key={`experience-${index}`}
                    className="rounded-card border border-paper-200 bg-paper-50 p-3 md:p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="num text-[11px] tracking-wide text-paper-500">
                        {t("Pengalaman", "Experience")}{" "}
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          patch((current) => ({
                            ...current,
                            data: {
                              ...current.data,
                              experiences: current.data.experiences.filter(
                                (_, position) => position !== index,
                              ),
                            },
                          }))
                        }
                        disabled={processing || draft.data.experiences.length === 1}
                        aria-label={t(
                          `Hapus pengalaman ${index + 1}`,
                          `Remove experience ${index + 1}`,
                        )}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {t("Hapus", "Remove")}
                      </Button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Field id={`cv-exp-role-${index}`} label={t("Posisi", "Role")}>
                        <TextInput
                          id={`cv-exp-role-${index}`}
                          value={item.role}
                          maxLength={70}
                          onChange={(event) =>
                            setExperience(index, "role", event.target.value)
                          }
                          placeholder={t("Staf Administrasi", "Administrative Assistant")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-exp-company-${index}`} label={t("Perusahaan", "Company")}>
                        <TextInput
                          id={`cv-exp-company-${index}`}
                          value={item.company}
                          maxLength={70}
                          onChange={(event) =>
                            setExperience(index, "company", event.target.value)
                          }
                          placeholder={t("PT Contoh Jaya", "Northwind Studio")}
                          disabled={processing}
                        />
                      </Field>
                      <Field
                        id={`cv-exp-period-${index}`}
                        label={t("Periode", "Period")}
                        hint={t("Contoh: 2022 - sekarang.", "Example: 2022 - present.")}
                      >
                        <TextInput
                          id={`cv-exp-period-${index}`}
                          value={item.period}
                          maxLength={28}
                          onChange={(event) =>
                            setExperience(index, "period", event.target.value)
                          }
                          placeholder="2022 - sekarang"
                          disabled={processing}
                        />
                      </Field>
                    </div>

                    <div className="mt-3">
                      <Field
                        id={`cv-exp-detail-${index}`}
                        label={t("Pencapaian", "Achievements")}
                      >
                        <textarea
                          id={`cv-exp-detail-${index}`}
                          value={item.detail}
                          rows={4}
                          maxLength={RESUME_LIMITS.detail}
                          onChange={(event) =>
                            setExperience(index, "detail", event.target.value)
                          }
                          placeholder={t(
                            "Menyusun laporan bulanan untuk 5 divisi.\nMerapikan arsip digital 2.000 dokumen.\nMengatur jadwal rapat mingguan tanpa bentrok.",
                            "Prepared monthly reports for 5 divisions.\nReorganised 2,000 digital documents.\nScheduled weekly meetings without conflicts.",
                          )}
                          disabled={processing}
                          className={`${controlClass} min-h-[104px] resize-y py-2 leading-relaxed`}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    patch((current) => ({
                      ...current,
                      data: {
                        ...current.data,
                        experiences: [
                          ...current.data.experiences,
                          { role: "", company: "", period: "", detail: "" },
                        ],
                      },
                    }))
                  }
                  disabled={
                    processing ||
                    draft.data.experiences.length >= RESUME_LIMITS.experience
                  }
                >
                  {t("Tambah pengalaman", "Add experience")}
                </Button>
              </div>
            </Panel>

            <Panel
              title={t("Pendidikan", "Education")}
              description={t(
                "Tulis dari jenjang terakhir. Catatan bisa dipakai untuk IPK atau kegiatan relevan.",
                "Start with the most recent. Use the note for GPA or relevant activities.",
              )}
              aside={
                <span className="num text-[11px] text-paper-500">
                  {draft.data.educations.length} / {RESUME_LIMITS.education}
                </span>
              }
            >
              <div className="space-y-3">
                {draft.data.educations.map((item, index) => (
                  <div
                    key={`education-${index}`}
                    className="rounded-card border border-paper-200 bg-paper-50 p-3 md:p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="num text-[11px] tracking-wide text-paper-500">
                        {t("Pendidikan", "Education")}{" "}
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          patch((current) => ({
                            ...current,
                            data: {
                              ...current.data,
                              educations: current.data.educations.filter(
                                (_, position) => position !== index,
                              ),
                            },
                          }))
                        }
                        disabled={processing || draft.data.educations.length === 1}
                        aria-label={t(
                          `Hapus pendidikan ${index + 1}`,
                          `Remove education ${index + 1}`,
                        )}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {t("Hapus", "Remove")}
                      </Button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Field id={`cv-edu-degree-${index}`} label={t("Jenjang dan jurusan", "Degree and major")}>
                        <TextInput
                          id={`cv-edu-degree-${index}`}
                          value={item.degree}
                          maxLength={70}
                          onChange={(event) =>
                            setEducation(index, "degree", event.target.value)
                          }
                          placeholder={t("S1 Manajemen", "BSc Management")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-edu-school-${index}`} label={t("Institusi", "Institution")}>
                        <TextInput
                          id={`cv-edu-school-${index}`}
                          value={item.school}
                          maxLength={70}
                          onChange={(event) =>
                            setEducation(index, "school", event.target.value)
                          }
                          placeholder={t("Universitas Contoh", "State University")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-edu-period-${index}`} label={t("Periode", "Period")}>
                        <TextInput
                          id={`cv-edu-period-${index}`}
                          value={item.period}
                          maxLength={28}
                          onChange={(event) =>
                            setEducation(index, "period", event.target.value)
                          }
                          placeholder="2017 - 2021"
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-edu-note-${index}`} label={t("Catatan", "Note")}>
                        <TextInput
                          id={`cv-edu-note-${index}`}
                          value={item.note}
                          maxLength={90}
                          onChange={(event) =>
                            setEducation(index, "note", event.target.value)
                          }
                          placeholder={t("IPK 3,62", "GPA 3.62")}
                          disabled={processing}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    patch((current) => ({
                      ...current,
                      data: {
                        ...current.data,
                        educations: [
                          ...current.data.educations,
                          { degree: "", school: "", period: "", note: "" },
                        ],
                      },
                    }))
                  }
                  disabled={
                    processing ||
                    draft.data.educations.length >= RESUME_LIMITS.education
                  }
                >
                  {t("Tambah pendidikan", "Add education")}
                </Button>
              </div>
            </Panel>

            <Panel
              title={t("Keahlian", "Skills")}
              description={t(
                "Pisahkan dengan koma. Utilo membungkus daftar mengikuti lebar halaman.",
                "Separate with commas. Utilo wraps the list to the page width.",
              )}
            >
              <label htmlFor="cv-skills" className="sr-only">
                {t("Keahlian", "Skills")}
              </label>
              <textarea
                id="cv-skills"
                value={draft.data.skills}
                rows={3}
                maxLength={RESUME_LIMITS.skills}
                onChange={(event) => setField("skills", event.target.value)}
                placeholder={t(
                  "Microsoft Excel, penyusunan laporan, arsip digital, komunikasi tertulis, manajemen jadwal",
                  "Microsoft Excel, report writing, digital filing, written communication, scheduling",
                )}
                disabled={processing}
                className={`${controlClass} min-h-[88px] resize-y py-2 leading-relaxed`}
              />
            </Panel>

            <Panel
              title={t("Bahasa", "Languages")}
              description={t(
                "Cantumkan bahasa yang kamu pakai di pekerjaan, bukan yang baru dipelajari.",
                "List languages you use at work, not ones you have just started learning.",
              )}
              aside={
                <span className="num text-[11px] text-paper-500">
                  {draft.data.languages.length} / {RESUME_LIMITS.language}
                </span>
              }
            >
              <div className="space-y-3">
                {draft.data.languages.map((item, index) => (
                  <div
                    key={`language-${index}`}
                    className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
                  >
                    <Field id={`cv-lang-name-${index}`} label={t("Bahasa", "Language")}>
                      <TextInput
                        id={`cv-lang-name-${index}`}
                        value={item.name}
                        maxLength={30}
                        onChange={(event) =>
                          setLanguage(index, "name", event.target.value)
                        }
                        placeholder={t("Indonesia", "Indonesian")}
                        disabled={processing}
                      />
                    </Field>
                    <Field id={`cv-lang-level-${index}`} label={t("Tingkat", "Level")}>
                      <TextInput
                        id={`cv-lang-level-${index}`}
                        value={item.level}
                        maxLength={30}
                        onChange={(event) =>
                          setLanguage(index, "level", event.target.value)
                        }
                        placeholder={t("Aktif profesional", "Professional")}
                        disabled={processing}
                      />
                    </Field>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mb-0.5"
                      onClick={() =>
                        patch((current) => ({
                          ...current,
                          data: {
                            ...current.data,
                            languages: current.data.languages.filter(
                              (_, position) => position !== index,
                            ),
                          },
                        }))
                      }
                      disabled={processing || draft.data.languages.length === 1}
                      aria-label={t(
                        `Hapus bahasa ${index + 1}`,
                        `Remove language ${index + 1}`,
                      )}
                      icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      {t("Hapus", "Remove")}
                    </Button>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    patch((current) => ({
                      ...current,
                      data: {
                        ...current.data,
                        languages: [
                          ...current.data.languages,
                          { name: "", level: "" },
                        ],
                      },
                    }))
                  }
                  disabled={
                    processing ||
                    draft.data.languages.length >= RESUME_LIMITS.language
                  }
                >
                  {t("Tambah bahasa", "Add language")}
                </Button>
              </div>
            </Panel>

            <Panel
              title={t("Sertifikasi", "Certifications")}
              description={t(
                "Kursus, sertifikat, atau pelatihan yang relevan dengan posisi yang dilamar.",
                "Courses, certificates, or training relevant to the role you are applying for.",
              )}
              aside={
                <span className="num text-[11px] text-paper-500">
                  {draft.data.certifications.length} / {RESUME_LIMITS.certification}
                </span>
              }
            >
              <div className="space-y-3">
                {draft.data.certifications.map((item, index) => (
                  <div
                    key={`certification-${index}`}
                    className="rounded-card border border-paper-200 bg-paper-50 p-3 md:p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="num text-[11px] tracking-wide text-paper-500">
                        {t("Sertifikasi", "Certification")}{" "}
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          patch((current) => ({
                            ...current,
                            data: {
                              ...current.data,
                              certifications: current.data.certifications.filter(
                                (_, position) => position !== index,
                              ),
                            },
                          }))
                        }
                        disabled={
                          processing || draft.data.certifications.length === 1
                        }
                        aria-label={t(
                          `Hapus sertifikasi ${index + 1}`,
                          `Remove certification ${index + 1}`,
                        )}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {t("Hapus", "Remove")}
                      </Button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <Field id={`cv-cert-name-${index}`} label={t("Nama", "Name")}>
                        <TextInput
                          id={`cv-cert-name-${index}`}
                          value={item.name}
                          maxLength={70}
                          onChange={(event) =>
                            setCertification(index, "name", event.target.value)
                          }
                          placeholder={t("Administrasi Perkantoran", "Office Administration")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-cert-issuer-${index}`} label={t("Penerbit", "Issuer")}>
                        <TextInput
                          id={`cv-cert-issuer-${index}`}
                          value={item.issuer}
                          maxLength={60}
                          onChange={(event) =>
                            setCertification(index, "issuer", event.target.value)
                          }
                          placeholder={t("Lembaga Contoh", "Example Institute")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`cv-cert-year-${index}`} label={t("Tahun", "Year")}>
                        <TextInput
                          id={`cv-cert-year-${index}`}
                          value={item.year}
                          maxLength={12}
                          onChange={(event) =>
                            setCertification(index, "year", event.target.value)
                          }
                          placeholder="2024"
                          disabled={processing}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    patch((current) => ({
                      ...current,
                      data: {
                        ...current.data,
                        certifications: [
                          ...current.data.certifications,
                          { name: "", issuer: "", year: "" },
                        ],
                      },
                    }))
                  }
                  disabled={
                    processing ||
                    draft.data.certifications.length >= RESUME_LIMITS.certification
                  }
                >
                  {t("Tambah sertifikasi", "Add certification")}
                </Button>
              </div>
            </Panel>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t(
                      "Isian CV tersimpan otomatis sebagai draf agar tidak hilang saat halaman ditutup. File PDF dibuat saat kamu menekan tombol.",
                      "Your resume details are saved automatically as a draft so they survive a page reload. The PDF is built when you press the button.",
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                      variant={resetArmed ? "danger" : "secondary"}
                      size="sm"
                      onClick={handleResetDraft}
                      disabled={processing}
                    >
                      {resetArmed
                        ? t("Ya, hapus semua isian", "Yes, clear everything")
                        : t("Hapus draf", "Clear draft")}
                    </Button>
                    {resetArmed ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setResetArmed(false)}
                      >
                        {t("Batal", "Cancel")}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
          </SettingsSheet>

          <aside className="min-w-0 space-y-4 lg:col-start-2 lg:row-start-2 lg:sticky lg:top-24 lg:self-start">
            <div
              id="pratinjau-cv"
              className="scroll-mt-24 rounded-panel border border-paper-200 bg-surface p-3 shadow-card md:p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <p className="num text-[11px] tracking-wide text-paper-500">
                  {t("Pratinjau", "Preview")}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden lg:inline-flex"
                  onClick={() => previewDialogRef.current?.showModal()}
                  icon={<Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {t("Perbesar", "Enlarge")}
                </Button>
              </div>
              <CvPreview data={draft.data} options={draft.style} photo={draft.photo} />
            </div>

            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menyusun CV", "Building resume")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleBuild}
                  disabled={disabled}
                  icon={<Wand2 className="h-4 w-4" aria-hidden="true" />}
                >
                  {job.result
                    ? t("Buat ulang PDF", "Rebuild PDF")
                    : t("Buat PDF CV", "Create resume PDF")}
                </Button>
              )}

              {!nameReady ? (
                <WorkbenchNote>
                  {t(
                    "Isi nama lengkap untuk mulai membuat CV.",
                    "Enter your full name to start building the resume.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Template ${draft.style.template === "klasik" ? "Klasik" : draft.style.template === "ringkas" ? "Ringkas" : "Modern"}, ${activeSections} bagian aktif.`,
                    `${draft.style.template === "klasik" ? "Classic" : draft.style.template === "ringkas" ? "Compact" : "Modern"} template, ${activeSections} active sections.`,
                  )}
                </WorkbenchNote>
              )}

              {job.error ? (
                <div className="mt-4">
                  <ErrorAlerts errors={[job.error]} onDismiss={job.reset} />
                </div>
              ) : null}

              {job.status === "cancelled" ? (
                <div className="mt-4">
                  <Alert
                    tone="info"
                    title={t("Proses dihentikan", "Processing stopped")}
                  >
                    {t(
                      "Isian CV tetap utuh dan bisa diproses ulang.",
                      "Your resume details are intact and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        {job.result ? (
          <div className="mt-2 scroll-mt-24 md:mt-4">
            <ResultCard
              heading={t("CV siap diunduh", "Resume ready to download")}
              result={job.result}
              onAgain={job.reset}
              onClear={job.reset}
            />
          </div>
        ) : null}
      </div>

      {!processing && !job.result ? (
        <StickyActionBar
          countLabel={
            nameReady
              ? t(
                  `${draft.data.fullName.trim()} · ${activeSections} bagian`,
                  `${draft.data.fullName.trim()} · ${activeSections} sections`,
                )
              : t("Isi nama terlebih dahulu", "Enter your name first")
          }
          buttonLabel={t("Buat PDF", "Create PDF")}
          onClick={handleBuild}
          disabled={disabled}
        />
      ) : null}

      <SettingsFallbackButton />

      <dialog
        ref={previewDialogRef}
        aria-label={t("Pratinjau CV", "Resume preview")}
        onClick={(event) => {
          if (event.target === previewDialogRef.current) {
            previewDialogRef.current?.close();
          }
        }}
        className="m-auto w-[calc(100vw-1.5rem)] max-w-[860px] rounded-panel border border-paper-300 bg-paper-50 p-0 text-paper-900 shadow-dialog backdrop:bg-paper-900/60"
      >
        <div className="flex items-center justify-between gap-3 border-b border-paper-200 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-paper-900">
              {t("Pratinjau CV", "Resume preview")}
            </p>
            <p className="num mt-0.5 text-[11px] text-paper-500">
              {draft.style.paper === "f4"
                ? "F4"
                : draft.style.paper === "letter"
                  ? "Letter"
                  : "A4"}{" "}
              · {t("mendekati ukuran cetak", "close to print size")}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => previewDialogRef.current?.close()}
            icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {t("Tutup", "Close")}
          </Button>
        </div>
        <div className="max-h-[76vh] overflow-auto p-3 md:p-4">
          <div className="mx-auto w-full max-w-[794px]">
            <CvPreview
              data={draft.data}
              options={draft.style}
              photo={draft.photo}
            />
          </div>
        </div>
      </dialog>
    </ToolPage>
  );
}
