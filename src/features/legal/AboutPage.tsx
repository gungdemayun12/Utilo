import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getRouteSeo } from "../../content/seo";
import {
  getSiteAuthor,
  SITE_CONTACT_EMAIL,
  SITE_PORTFOLIO_URL,
} from "../../content/site";
import { useLocale } from "../../contexts/LocaleContext";
import { Seo } from "../../lib/seo/Seo";

export function AboutPage() {
  const { locale, t } = useLocale();
  const seo = getRouteSeo(locale).about;
  const author = getSiteAuthor(locale);

  const principles =
    locale === "en"
      ? [
          {
            title: "No account, no in-document stamp",
            text: "You do not need to sign up to use core tools. Documents never receive a stamp or image inside the file; only the file name carries the Utilo tag. There are no download limits.",
          },
          {
            title: "Limits stated upfront",
            text: "When a format is unsupported or an operation rasterizes text, each tool page explains it before you press process.",
          },
        ]
      : [
          {
            title: "Tanpa akun, tanpa cap di dokumen",
            text: "Kamu tidak perlu mendaftar untuk memakai alat inti. Isi dokumen tidak diberi cap atau gambar; hanya nama file yang memuat nama Utilo. Tidak ada batas unduhan.",
          },
          {
            title: "Batas disebut lebih awal",
            text: "Jika suatu format belum didukung atau hasilnya bisa kehilangan teks, halaman alat menjelaskannya sebelum kamu menekan tombol proses.",
          },
        ];

  return (
    <>
      <Seo {...seo} />
      <div className="container-page pt-10 md:pt-14">
        <div className="max-w-[860px]">
          <p className="kicker">{t("Tentang / 03", "About / 03")}</p>
          <h1
            tabIndex={-1}
            className="mt-3 font-display text-[42px] leading-[0.98] tracking-tight text-paper-900 focus:outline-none sm:text-[52px] md:text-[60px]"
          >
            {t("Tentang Utilo", "About Utilo")}
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-paper-700">
            {t(
              "Utilo adalah kumpulan alat PDF dan gambar untuk pekerjaan yang sering muncul di Indonesia: mengecilkan berkas untuk portal, menggabungkan lampiran lamaran, merapikan halaman hasil scan, dan menyiapkan pas foto.",
              "Utilo is a collection of PDF and image tools for everyday document work: shrinking files for upload portals, merging job applications, tidying scanned pages, and preparing ID photos.",
            )}
          </p>
        </div>

        <div className="legal-prose mt-10 border-t border-paper-300 pt-8 md:mt-12">
          {locale === "en" ? (
            <>
              <h2>What is Utilo</h2>
              <p>
                Utilo is a focused toolkit for everyday document tasks. There
                are no accounts, no fees, and no stamps inside exported files;
                only the file name carries the Utilo tag.
              </p>

              <h2>Who it is for</h2>
              <p>
                Students uploading assignments to campus portals, job seekers
                preparing application packets, small businesses sending catalogs
                over chat, and administrators organizing attachments. Utilo is
                built for everyday devices, including phones with limited memory.
              </p>

              <h2>Principles we follow</h2>
              <div className="mt-4 space-y-5">
                {principles.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>

              <h2>Who builds it</h2>
              <p>
                Utilo is built by {author}, an independent web developer in
                Indonesia. This site does not represent any university, agency,
                or company. Questions, bug reports, and feedback can be sent to{" "}
                <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
              </p>
              {SITE_PORTFOLIO_URL ? (
                <p>
                  Development notes and portfolio:{" "}
                  <a
                    href={SITE_PORTFOLIO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1"
                  >
                    open portfolio
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  .
                </p>
              ) : null}

              <h2>Not supported yet</h2>
              <ul>
                <li>Pixel-exact Office document conversions.</li>
                <li>Unlocking password-protected PDFs.</li>
                <li>Cloud sync and cross-device file history.</li>
                <li>OCR to convert scanned pages into editable text.</li>
                <li>iPhone HEIC photos without converting to JPG first.</li>
              </ul>

              <h2>How to send feedback</h2>
              <p>
                If a file fails to process, mention the tool you used, your
                device, and the error message shown. A short description is
                usually enough to investigate.
              </p>
            </>
          ) : (
            <>
              <h2>Apa itu Utilo</h2>
              <p>
                Utilo adalah kumpulan alat dokumen untuk kerja sehari-hari.
                Tidak ada akun, tidak ada biaya, dan isi file tidak diberi cap;
                hanya nama file yang memuat nama Utilo.
              </p>

              <h2>Untuk siapa</h2>
              <p>
                Untuk mahasiswa yang mengunggah tugas ke portal kampus, pencari
                kerja yang menyiapkan berkas lamaran, pelaku usaha kecil yang
                mengirim katalog lewat pesan, dan staf administrasi yang
                merapikan lampiran. Utilo dibuat untuk perangkat biasa, termasuk
                ponsel dengan memori terbatas.
              </p>

              <h2>Prinsip yang kami pegang</h2>
              <div className="mt-4 space-y-5">
                {principles.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>

              <h2>Siapa pembuatnya</h2>
              <p>
                Utilo dikembangkan oleh {author}, pengembang web independen di
                Indonesia. Situs ini tidak mewakili kampus, instansi, atau
                perusahaan mana pun. Pertanyaan, laporan bug, dan masukan bisa
                dikirim ke{" "}
                <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
              </p>
              {SITE_PORTFOLIO_URL ? (
                <p>
                  Catatan pengembangan dan portofolio:{" "}
                  <a
                    href={SITE_PORTFOLIO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1"
                  >
                    buka portofolio
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  .
                </p>
              ) : null}

              <h2>Yang belum didukung</h2>
              <ul>
                <li>Konversi Office dengan layout yang tetap presisi.</li>
                <li>Membuka PDF yang dikunci kata sandi.</li>
                <li>Sinkronisasi cloud dan riwayat lintas perangkat.</li>
                <li>OCR untuk mengubah scan menjadi teks.</li>
                <li>
                  HEIC dari iPhone tanpa mengubahnya ke JPG terlebih dahulu.
                </li>
              </ul>

              <h2>Cara memberi masukan</h2>
              <p>
                Jika ada file yang gagal diproses, sebutkan alat yang dipakai,
                perangkat, dan pesan error yang muncul. Deskripsi masalah
                biasanya cukup untuk menelusuri penyebab.
              </p>
            </>
          )}

          <div className="mt-8 rounded-panel border border-spot-line bg-spot p-5 text-spot-ink sm:p-6">
            <p className="num text-[11px] tracking-[0.08em] text-spot-muted">
              {t("MULAI DI SINI", "START HERE")}
            </p>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-spot-ink sm:text-base">
              {locale === "en" ? (
                <>
                  Start with the most used tool,{" "}
                  <Link
                    to="/kompres-pdf"
                    className="font-medium text-spot-accent underline decoration-spot-accent/40 underline-offset-4 transition-colors duration-150 hover:decoration-spot-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent"
                  >
                    Compress PDF
                  </Link>
                  , or browse{" "}
                  <Link
                    to="/#alat"
                    className="font-medium text-spot-accent underline decoration-spot-accent/40 underline-offset-4 transition-colors duration-150 hover:decoration-spot-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent"
                  >
                    all tools
                  </Link>
                  .
                </>
              ) : (
                <>
                  Mulai dari alat yang paling sering dipakai,{" "}
                  <Link
                    to="/kompres-pdf"
                    className="font-medium text-spot-accent underline decoration-spot-accent/40 underline-offset-4 transition-colors duration-150 hover:decoration-spot-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent"
                  >
                    Kompres PDF
                  </Link>
                  , atau lihat{" "}
                  <Link
                    to="/#alat"
                    className="font-medium text-spot-accent underline decoration-spot-accent/40 underline-offset-4 transition-colors duration-150 hover:decoration-spot-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent"
                  >
                    semua alat
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
