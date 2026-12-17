import { getRouteSeo } from "../../content/seo";
import { SITE_CONTACT_EMAIL } from "../../content/site";
import { useLocale } from "../../contexts/LocaleContext";
import { LegalPage } from "./LegalPage";

export function TermsPage() {
  const { locale, t } = useLocale();
  const seo = getRouteSeo(locale).terms;

  return (
    <LegalPage
      seo={seo}
      kicker={t("Syarat / 02", "Terms / 02")}
      title={t("Syarat penggunaan", "Terms of use")}
      intro={t(
        "Aturan dasar memakai Utilo. Singkatnya: gunakan file yang berhak kamu proses, periksa hasil sebelum mengirim, dan jangan menganggap Utilo sebagai layanan resmi merek lain.",
        "Basic rules for using Utilo. In short: only process files you have the right to use, inspect outputs before submitting, and do not treat Utilo as an official service of another brand.",
      )}
    >
      {locale === "en" ? (
        <>
          <h2>Service as-is</h2>
          <p>
            Utilo is provided as-is and as available. These tools are built for
            everyday document tasks, not for workflows that require guaranteed
            perfection, forensic integrity, or strict regulatory certification.
          </p>

          <h2>Files you may process</h2>
          <p>
            You may only process files that you own or have permission to edit.
            Do not use Utilo to infringe copyright, bypass access restrictions
            on someone else&apos;s documents, or distribute unlawful material.
          </p>

          <h2>No guarantee of error-free output</h2>
          <p>
            Device hardware, memory, and file structure can affect output. Utilo
            tries to show clear messages when processing fails, but does not
            guarantee every file can be read or that outputs will fit every
            portal rule. Always inspect results before uploading elsewhere.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the extent permitted by applicable law, Utilo and its creator
            are not liable for direct or indirect damages arising from using or
            being unable to use this service, including lost data, rejected
            submissions on external portals, or decisions made from outputs.
          </p>

          <h2>Not affiliated with other brands</h2>
          <p>
            Utilo is not an official service of iLovePDF, Adobe, Microsoft,
            Google, or any other brand mentioned in everyday work. Utilo is also
            not affiliated with any university portal, government agency, or job
            board where you submit files.
          </p>

          <h2>Signatures and beta features</h2>
          <p>
            Where visual signature features exist, they are purely visual and
            not certified digital signatures. Features marked as beta may change,
            be limited, or be discontinued without long notice. Do not rely on
            beta features for legally binding documents.
          </p>

          <h2>Changes to these terms</h2>
          <p>
            These terms may be updated as features evolve. The updated date at
            the top of this page shows the active version. Continuing to use
            Utilo after updates means you accept the revised terms.
          </p>

          <h2>Governing law</h2>
          <p>
            These terms follow the laws of Indonesia. If any dispute arises,
            both parties agree to seek an amicable resolution first.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms can be sent to{" "}
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
          </p>
          <p>
            This page is not legal advice. For specific legal needs, consult a
            qualified professional.
          </p>
        </>
      ) : (
        <>
          <h2>Layanan apa adanya</h2>
          <p>
            Utilo disediakan apa adanya dan sebagaimana tersedia. Alat ini
            dibuat untuk membantu pekerjaan dokumen sehari-hari, bukan untuk
            kebutuhan yang menuntut jaminan hasil sempurna, integritas forensik,
            atau kepatuhan pada aturan tertentu.
          </p>

          <h2>File yang boleh diproses</h2>
          <p>
            Kamu hanya boleh memproses file yang kamu miliki atau yang kamu
            punya izin untuk mengolah. Jangan memakai Utilo untuk melanggar hak
            cipta, membuka dokumen milik orang lain tanpa izin, atau menyebarkan
            isi yang melanggar hukum.
          </p>

          <h2>Tidak ada jaminan bebas error</h2>
          <p>
            Perangkat, memori, dan struktur file bisa memengaruhi hasil. Utilo
            berusaha menampilkan pesan yang jelas saat proses gagal, tetapi
            tidak menjamin bahwa setiap file bisa dibaca atau bahwa hasilnya
            sesuai harapan. Selalu periksa hasil sebelum mengirim atau
            mengunggahnya ke layanan lain.
          </p>

          <h2>Batas tanggung jawab</h2>
          <p>
            Sejauh diizinkan hukum yang berlaku, Utilo dan pembuatnya tidak
            bertanggung jawab atas kerugian langsung atau tidak langsung yang
            timbul dari penggunaan atau ketidakmampuan memakai layanan ini.
            Termasuk kehilangan data, penolakan berkas oleh portal lain, atau
            keputusan yang diambil berdasarkan hasil proses.
          </p>

          <h2>Bukan layanan resmi merek lain</h2>
          <p>
            Utilo bukan layanan resmi iLovePDF, Adobe, Microsoft, Google, atau
            merek lain yang mungkin disebut dalam percakapan sehari-hari. Utilo
            juga tidak berafiliasi dengan portal kampus, instansi pemerintah,
            atau platform lowongan kerja tempat kamu mengirim file.
          </p>

          <h2>Tanda tangan dan fitur beta</h2>
          <p>
            Jika fitur tanda tangan tersedia, tanda tangan tersebut bersifat
            visual dan bukan tanda tangan elektronik tersertifikasi. Fitur yang
            ditandai beta dapat berubah, dibatasi, atau dihentikan tanpa
            pemberitahuan panjang. Jangan memakai fitur beta untuk dokumen yang
            membutuhkan kepastian hukum atau format final.
          </p>

          <h2>Perubahan syarat</h2>
          <p>
            Syarat ini dapat diperbarui seiring perubahan fitur. Tanggal
            pembaruan di bagian atas halaman menunjukkan versi yang berlaku.
            Dengan terus memakai Utilo setelah pembaruan, kamu dianggap menerima
            syarat yang baru.
          </p>

          <h2>Hukum yang berlaku</h2>
          <p>
            Syarat ini mengikuti hukum yang berlaku di Indonesia. Jika ada
            perselisihan, para pihak diharapkan menyelesaikannya secara
            musyawarah terlebih dahulu.
          </p>

          <h2>Kontak</h2>
          <p>
            Pertanyaan tentang syarat ini bisa dikirim ke{" "}
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
          </p>
          <p>
            Halaman ini bukan nasihat hukum. Untuk kebutuhan hukum tertentu,
            konsultasikan dengan profesional yang berwenang.
          </p>
        </>
      )}
    </LegalPage>
  );
}
