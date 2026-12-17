import { getRouteSeo } from "../../content/seo";
import { SITE_CONTACT_EMAIL } from "../../content/site";
import { useLocale } from "../../contexts/LocaleContext";
import { LegalPage } from "./LegalPage";

export function PrivacyPage() {
  const { locale, t } = useLocale();
  const seo = getRouteSeo(locale).privacy;

  return (
    <LegalPage
      seo={seo}
      kicker={t("Privasi / 01", "Privacy / 01")}
      title={t("Privasi", "Privacy")}
      intro={t(
        "Halaman ini menjelaskan apa yang terjadi pada file, draf, dan preferensi kamu saat memakai Utilo. Setiap bagian bisa kamu cocokkan dengan perilaku aplikasi.",
        "This page explains what happens to your files, drafts, and preferences when you use Utilo. Each section can be checked against how the app actually behaves.",
      )}
    >
      {locale === "en" ? (
        <>
          <h2>Summary</h2>
          <ul>
            <li>
              Files you pick are read by the tool page itself and are not sent to
              a Utilo server.
            </li>
            <li>There are no accounts, subscriptions, or usage history.</li>
            <li>No analytics, advertising, or tracking cookies.</li>
            <li>
              Outputs exist only while the tab is open, unless you download them.
            </li>
            <li>
              Some tool settings and a resume draft are kept on this device. The
              section below explains how to remove them.
            </li>
          </ul>

          <h2>Files you pick</h2>
          <p>
            When you choose a PDF, image, or text file, the tool page receives
            temporary access from the system to read its contents. Processing is
            handled by libraries that ship with the page, such as pdf-lib,
            pdf.js, and canvas. No network request carries file contents, because
            Utilo has no upload endpoint, object storage, or processing queue.
          </p>
          <p>
            Because nothing is stored on a server, results cannot be recovered
            for you. If a tab closes before you download, the output is gone and
            the file needs to be processed again.
          </p>

          <h2>What never reaches a server</h2>
          <ul>
            <li>Accounts, profiles, or login data.</li>
            <li>Names of the files you select.</li>
            <li>Document contents, typed text, photos, or processed output.</li>
            <li>Usage history across tools.</li>
          </ul>
          <p>
            Details you enter into a tool, such as the resume builder, stay on
            your device as a draft. The next section covers that.
          </p>

          <h2>What is stored on this device</h2>
          <p>
            Utilo uses <code>localStorage</code>, storage that belongs to this
            site in your browser. Only the following items are written, and only
            when the related tool is used.
          </p>
          <ul>
            <li>
              <strong>Preferences.</strong> Theme, language, and the last choice
              for settings such as target size, DPI, output format, or quality.
              Stored under the <code>utilo:</code> prefix. They do not contain
              document contents.
            </li>
            <li>
              <strong>Resume draft.</strong> Name, contact details, summary,
              experience, education, skills, languages, certifications, and a
              small profile photo. This is personal data. It stays until you
              press Clear draft in the resume builder or delete site data.
            </li>
            <li>
              <strong>Signature text.</strong> The name you type in the signature
              maker, so the field is not empty when you return.
            </li>
            <li>
              <strong>App cache.</strong> If the site is installed as an app
              (PWA), a service worker stores app files such as HTML, JavaScript,
              CSS, fonts, and icons so it can open offline. This cache never
              contains the documents you process.
            </li>
          </ul>
          <p>
            To remove all of it, open your browser site settings and delete site
            data for Utilo. That also resets preferences, so tools return to
            their default settings.
          </p>

          <h2>Outputs</h2>
          <p>
            Results such as a new PDF or PNG live in tab memory while the page is
            open. After the tab closes or reloads, they disappear unless you have
            downloaded them. Utilo cannot access files that are already in your
            downloads folder.
          </p>

          <h2>Hosting and logs</h2>
          <p>
            Utilo is served by a hosting provider. Like any web server, that
            provider records standard request metadata such as IP address, access
            time, requested page, and browser user agent for delivery, security,
            and abuse prevention. File contents never travel in a request, so
            they cannot appear in those logs. We do not build profiles from these
            logs or combine them with other data.
          </p>

          <h2>Analytics and cookies</h2>
          <p>
            This version uses no third-party analytics, advertising pixels,
            tracking cookies, or font and script services from other domains. No
            cookies are set to run the tools. <code>localStorage</code> is not a
            cookie and is never sent to a server.
          </p>
          <p>
            If you follow a link from Utilo to another site, that site&rsquo;s own
            policy applies once you leave.
          </p>

          <h2>Your rights under the PDP Law</h2>
          <p>
            Indonesia&rsquo;s Personal Data Protection Law grants rights to
            access, correct, delete, withdraw consent, and object to personal data
            processing. Because Utilo does not store account data or file
            contents on a server, most of those rights are exercised directly:
          </p>
          <ul>
            <li>
              To remove preferences and the resume draft, delete site data for
              Utilo in your browser settings.
            </li>
            <li>
              To remove outputs, delete the downloaded files from your device.
            </li>
            <li>
              For other questions or requests, email the contact address below.
            </li>
          </ul>

          <h2>Changes</h2>
          <p>
            This policy changes when the tools or their technical behaviour
            change. The date at the top of the page marks the current version.
            Anything that affects what is stored will be described here rather
            than slipped into fine print.
          </p>

          <h2>Contact</h2>
          <p>
            Privacy questions can be sent to{" "}
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
            Include the tool and device you were using if the question is about
            technical behaviour. If something on this page does not match what
            you experienced, tell us and that section will be corrected.
          </p>
          <p>
            This page is not legal advice. If you need formal guidance for a
            specific case, consult a qualified professional.
          </p>
        </>
      ) : (
        <>
          <h2>Ringkasan</h2>
          <ul>
            <li>
              File yang kamu pilih dibaca oleh halaman alat itu sendiri dan tidak
              dikirim ke server Utilo.
            </li>
            <li>Tidak ada akun, langganan, atau riwayat penggunaan.</li>
            <li>Tidak ada analytics, iklan, atau cookie pelacak.</li>
            <li>
              Hasil proses hanya ada selama tab terbuka, kecuali kamu
              mengunduhnya.
            </li>
            <li>
              Sebagian pilihan alat dan draf CV tersimpan di perangkat ini.
              Bagian di bawah menjelaskan cara menghapusnya.
            </li>
          </ul>

          <h2>File yang kamu pilih</h2>
          <p>
            Saat kamu memilih PDF, gambar, atau teks, halaman alat menerima akses
            sementara dari sistem untuk membaca isinya. Pengolahan dilakukan oleh
            pustaka yang ikut dimuat bersama halaman, seperti pdf-lib, pdf.js,
            dan canvas. Tidak ada permintaan jaringan yang membawa isi file,
            karena Utilo tidak memiliki endpoint unggah, penyimpanan objek, atau
            antrean pemrosesan.
          </p>
          <p>
            Karena tidak ada yang disimpan di server, hasil juga tidak bisa kami
            pulihkan. Kalau tab tertutup sebelum kamu mengunduh, hasilnya hilang
            dan file perlu diproses ulang.
          </p>

          <h2>Data yang tidak sampai ke server</h2>
          <ul>
            <li>Akun, profil, atau data login.</li>
            <li>Nama file yang kamu pilih.</li>
            <li>Isi dokumen, teks yang diketik, foto, atau hasil proses.</li>
            <li>Riwayat penggunaan antaralat.</li>
          </ul>
          <p>
            Data yang kamu isi di dalam alat, misalnya di Pembuat CV, tetap
            berada di perangkat sebagai draf. Bagian berikut menjelaskannya.
          </p>

          <h2>Yang tersimpan di perangkat ini</h2>
          <p>
            Utilo memakai <code>localStorage</code>, penyimpanan milik situs ini
            di browser kamu. Hanya data berikut yang ditulis, dan hanya saat alat
            terkait dipakai.
          </p>
          <ul>
            <li>
              <strong>Preferensi.</strong> Tema, bahasa, dan pilihan terakhir
              untuk pengaturan seperti ukuran target, DPI, format keluaran, atau
              kualitas. Disimpan dengan awalan <code>utilo:</code> dan tidak
              berisi isi dokumen.
            </li>
            <li>
              <strong>Draf CV.</strong> Nama, kontak, ringkasan, pengalaman,
              pendidikan, keahlian, bahasa, sertifikasi, dan foto profil ukuran
              kecil. Ini termasuk data pribadi. Draf tersimpan sampai kamu
              menekan Hapus draf di Pembuat CV atau menghapus data situs.
            </li>
            <li>
              <strong>Teks tanda tangan.</strong> Nama yang kamu ketik di Pembuat
              Tanda Tangan, agar kolomnya tidak kosong saat halaman dibuka lagi.
            </li>
            <li>
              <strong>Cache aplikasi.</strong> Jika situs dipasang sebagai
              aplikasi (PWA), service worker menyimpan file aplikasi seperti
              HTML, JavaScript, CSS, font, dan ikon agar bisa dibuka tanpa
              internet. Cache ini tidak berisi dokumen yang kamu proses.
            </li>
          </ul>
          <p>
            Untuk menghapus semuanya, buka pengaturan situs di browser dan hapus
            data situs untuk Utilo. Tindakan itu juga menghapus preferensi,
            sehingga alat kembali ke pengaturan awal.
          </p>

          <h2>Hasil proses</h2>
          <p>
            Hasil seperti PDF baru atau PNG tersimpan di memori tab selama
            halaman terbuka. Setelah tab ditutup atau dimuat ulang, hasil itu
            hilang kecuali sudah kamu unduh. Utilo tidak bisa mengakses file yang
            sudah ada di folder unduhanmu.
          </p>

          <h2>Hosting dan log</h2>
          <p>
            Utilo disajikan oleh penyedia hosting. Seperti server web lain,
            penyedia tersebut mencatat metadata permintaan standar seperti alamat
            IP, waktu akses, halaman yang diminta, dan user agent untuk
            pengiriman, keamanan, dan pencegahan penyalahgunaan. Isi file tidak
            pernah ikut dalam permintaan, sehingga tidak mungkin muncul di log.
            Kami tidak menyusun profil dari log tersebut dan tidak
            menggabungkannya dengan data lain.
          </p>

          <h2>Analitik dan cookie</h2>
          <p>
            Versi ini tidak memakai analytics pihak ketiga, pixel iklan, cookie
            pelacak, atau layanan font dan skrip dari domain lain. Tidak ada
            cookie yang dipasang untuk menjalankan alat.{" "}
            <code>localStorage</code> bukan cookie dan tidak pernah dikirim ke
            server.
          </p>
          <p>
            Kalau kamu mengikuti tautan dari Utilo ke situs lain, kebijakan situs
            tujuan yang berlaku setelah kamu meninggalkan Utilo.
          </p>

          <h2>Hak kamu menurut UU PDP</h2>
          <p>
            Undang-Undang Perlindungan Data Pribadi memberi hak untuk mengakses,
            memperbaiki, menghapus, menarik persetujuan, dan mengajukan keberatan
            atas pemrosesan data pribadi. Karena Utilo tidak menyimpan data akun
            atau isi file di server, sebagian besar hak itu bisa kamu jalankan
            sendiri:
          </p>
          <ul>
            <li>
              Untuk menghapus preferensi dan draf CV, hapus data situs untuk
              Utilo di pengaturan browser.
            </li>
            <li>Untuk menghapus hasil, hapus file yang sudah diunduh.</li>
            <li>
              Untuk pertanyaan atau permintaan lain, kirim email ke alamat
              kontak di bawah.
            </li>
          </ul>

          <h2>Perubahan</h2>
          <p>
            Kebijakan ini berubah jika alat atau cara kerja teknisnya berubah.
            Tanggal di bagian atas halaman menandai versi terakhir. Hal yang
            memengaruhi data yang tersimpan akan dijelaskan di halaman ini, bukan
            disisipkan diam-diam.
          </p>

          <h2>Kontak</h2>
          <p>
            Pertanyaan tentang privasi bisa dikirim ke{" "}
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
            Sertakan alat dan perangkat yang kamu pakai jika pertanyaannya
            menyangkut perilaku teknis. Kalau ada penjelasan di halaman ini yang
            tidak sesuai dengan yang kamu alami, beri tahu kami agar bagian itu
            diperbaiki.
          </p>
          <p>
            Halaman ini bukan nasihat hukum. Jika kamu membutuhkan pendapat hukum
            untuk kasus tertentu, konsultasikan dengan profesional yang
            berwenang.
          </p>
        </>
      )}
    </LegalPage>
  );
}
