// Unix timestamp is seconds since 1970-01-01T00:00:00Z.
// We support timestamps in seconds and milliseconds.

export type TimestampUnit = "seconds" | "milliseconds";

export type TimestampParseResult =
  | { ok: true; unix: number; unit: TimestampUnit; date: Date }
  | { ok: false; error: string };

export type DateParseResult =
  | { ok: true; unix: number; iso: string }
  | { ok: false; error: string };

/** Maximum reasonable timestamp: year 9999 in seconds. */
const MAX_UNIX_S = 253402300799;

export function parseUnixTimestamp(
  raw: string,
): TimestampParseResult {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { ok: false, error: "Masukkan angka Unix timestamp." };
  }

  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    return { ok: false, error: "Timestamp harus berupa bilangan bulat." };
  }

  if (num < 0) {
    return { ok: false, error: "Timestamp tidak boleh negatif." };
  }

  // Auto-detect unit: timestamps >= 1e12 are likely milliseconds
  let unix: number;
  let unit: TimestampUnit;
  if (num >= 1_000_000_000_000) {
    unix = Math.floor(num / 1000);
    unit = "milliseconds";
  } else {
    unix = num;
    unit = "seconds";
  }

  if (unix > MAX_UNIX_S) {
    return {
      ok: false,
      error: `Timestamp terlalu besar. Maksimal tahun 9999 (${MAX_UNIX_S}).`,
    };
  }

  const date = new Date(unix * 1000);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "Timestamp tidak bisa dikonversi ke tanggal." };
  }

  return { ok: true, unix, unit, date };
}

export function parseDateTimeLocal(raw: string): DateParseResult {
  if (raw.trim() === "") {
    return { ok: false, error: "Masukkan tanggal dan waktu." };
  }

  // datetime-local gives YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "Format tanggal tidak valid." };
  }

  const unix = Math.floor(date.getTime() / 1000);
  if (unix > MAX_UNIX_S) {
    return {
      ok: false,
      error: "Tanggal terlalu jauh ke depan. Maksimal tahun 9999.",
    };
  }

  return {
    ok: true,
    unix,
    iso: date.toISOString(),
  };
}

export function formatUnixDisplay(unix: number): {
  utc: string;
  relative: string;
} {
  const date = new Date(unix * 1000);
  const utc = date.toUTCString();

  const now = Date.now() / 1000;
  const diff = unix - now;
  const abs = Math.abs(diff);

  let relative: string;
  if (abs < 60) {
    relative = diff >= 0 ? "baru saja" : "baru saja";
  } else if (abs < 3600) {
    const min = Math.round(abs / 60);
    relative = diff >= 0 ? `${min} menit lagi` : `${min} menit lalu`;
  } else if (abs < 86400) {
    const hr = Math.round(abs / 3600);
    relative = diff >= 0 ? `${hr} jam lagi` : `${hr} jam lalu`;
  } else if (abs < 86400 * 365) {
    const days = Math.round(abs / 86400);
    relative = diff >= 0 ? `${days} hari lagi` : `${days} hari lalu`;
  } else {
    const years = Math.round(abs / (86400 * 365));
    relative = diff >= 0 ? `${years} tahun lagi` : `${years} tahun lalu`;
  }

  return { utc, relative };
}

export function toDateTimeLocalValue(unix: number): string {
  // Returns YYYY-MM-DDTHH:mm for datetime-local input (local time).
  const d = new Date(unix * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}
