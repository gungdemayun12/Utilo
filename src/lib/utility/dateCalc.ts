import { tPick } from "../i18n/locale";

export type CivilDate = {
  year: number;
  month: number;
  day: number;
};

export type DateShiftUnit = "days" | "weeks" | "months" | "years";

export type DateDifference = {
  totalDays: number;
  weeks: number;
  remainderDays: number;
  years: number;
  months: number;
  days: number;
  swapped: boolean;
  from: CivilDate;
  to: CivilDate;
};

export type AgeResult = {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  nextBirthday: CivilDate;
  daysUntilNextBirthday: number;
  birthdayToday: boolean;
  birthWeekday: number;
  referenceWeekday: number;
};

export const MIN_DATE_YEAR = 1;
export const MAX_DATE_YEAR = 9999;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

export function isValidCivilDate(
  year: number,
  month: number,
  day: number,
): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    year >= MIN_DATE_YEAR &&
    year <= MAX_DATE_YEAR &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

export function parseIsoDate(value: string): CivilDate | null {
  const match = ISO_DATE.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCivilDate(year, month, day)) return null;
  return { year, month, day };
}

export function formatIsoDate(date: CivilDate): string {
  const pad = (value: number, size: number) =>
    String(value).padStart(size, "0");
  return `${pad(date.year, 4)}-${pad(date.month, 2)}-${pad(date.day, 2)}`;
}

// Howard Hinnant's civil calendar algorithms, anchored at 1970-01-01 = 0.
export function daysFromCivil(date: CivilDate): number {
  const { year, month, day } = date;
  const y = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy =
    Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function civilFromDays(days: number): CivilDate {
  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor(
    (doe -
      Math.floor(doe / 1460) +
      Math.floor(doe / 36524) -
      Math.floor(doe / 146096)) /
      365,
  );
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp + (mp < 10 ? 3 : -9);
  const year = y + (month <= 2 ? 1 : 0);
  return { year, month, day };
}

export function weekdayIndex(date: CivilDate): number {
  // 0 = Sunday, 1 = Monday, ... 6 = Saturday.
  const days = daysFromCivil(date);
  return (((days + 4) % 7) + 7) % 7;
}

function outOfRange(): RangeError {
  return new RangeError(
    tPick(
      "Tanggal hasil berada di luar rentang tahun 1–9999.",
      "The resulting date is outside the year 1–9999 range.",
    ),
  );
}

export function addDays(date: CivilDate, amount: number): CivilDate {
  const result = civilFromDays(daysFromCivil(date) + amount);
  if (!isValidCivilDate(result.year, result.month, result.day)) {
    throw outOfRange();
  }
  return result;
}

export function addMonths(date: CivilDate, amount: number): CivilDate {
  const total = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(total / 12);
  const month = total - year * 12 + 1;
  if (year < MIN_DATE_YEAR || year > MAX_DATE_YEAR) throw outOfRange();
  const day = Math.min(date.day, daysInMonth(year, month));
  return { year, month, day };
}

export function addYears(date: CivilDate, amount: number): CivilDate {
  return addMonths(date, amount * 12);
}

export function shiftDate(
  date: CivilDate,
  amount: number,
  unit: DateShiftUnit,
): CivilDate {
  if (unit === "days") return addDays(date, amount);
  if (unit === "weeks") return addDays(date, amount * 7);
  if (unit === "months") return addMonths(date, amount);
  return addYears(date, amount);
}

function compareDays(a: CivilDate, b: CivilDate): number {
  const diff = daysFromCivil(a) - daysFromCivil(b);
  return diff === 0 ? 0 : diff < 0 ? -1 : 1;
}

export function differenceDates(a: CivilDate, b: CivilDate): DateDifference {
  const swapped = compareDays(a, b) > 0;
  const from = swapped ? b : a;
  const to = swapped ? a : b;

  const totalDays = daysFromCivil(to) - daysFromCivil(from);
  const weeks = Math.floor(totalDays / 7);
  const remainderDays = totalDays % 7;

  let totalMonths = (to.year - from.year) * 12 + (to.month - from.month);
  let anchor = addMonths(from, totalMonths);
  if (compareDays(anchor, to) > 0) {
    totalMonths -= 1;
    anchor = addMonths(from, totalMonths);
  }
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = daysFromCivil(to) - daysFromCivil(anchor);

  return {
    totalDays,
    weeks,
    remainderDays,
    years,
    months,
    days,
    swapped,
    from,
    to,
  };
}

function clampBirthday(year: number, month: number, day: number): CivilDate {
  const clampedDay = Math.min(day, daysInMonth(year, month));
  return { year, month, day: clampedDay };
}

export function ageOn(
  birth: CivilDate,
  reference: CivilDate,
): AgeResult | null {
  if (compareDays(birth, reference) > 0) return null;

  const diff = differenceDates(birth, reference);
  const totalDays = diff.totalDays;
  const totalMonths = diff.years * 12 + diff.months;

  const thisYear = clampBirthday(reference.year, birth.month, birth.day);
  let nextBirthday = thisYear;
  let daysUntil = daysFromCivil(thisYear) - daysFromCivil(reference);

  if (daysUntil < 0 && reference.year < MAX_DATE_YEAR) {
    nextBirthday = clampBirthday(reference.year + 1, birth.month, birth.day);
    daysUntil = daysFromCivil(nextBirthday) - daysFromCivil(reference);
  }

  return {
    years: diff.years,
    months: diff.months,
    days: diff.days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonths,
    nextBirthday,
    daysUntilNextBirthday: daysUntil,
    birthdayToday: daysUntil === 0,
    birthWeekday: weekdayIndex(birth),
    referenceWeekday: weekdayIndex(reference),
  };
}
