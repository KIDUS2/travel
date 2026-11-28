/**
 * Gregorian → Ethiopian calendar conversion (Amete Mihret era), via Julian Day Number.
 * Ethiopian years have 12 months of 30 days and a 13th month (Pagume) of 5 or 6 days.
 */

export const ETHIOPIAN_MONTHS_AM = [
  'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
  'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ',
];

export const ETHIOPIAN_MONTHS_EN = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit',
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume',
];

const ETHIOPIC_EPOCH_OFFSET = 1723856;

export interface EthiopianDate {
  year: number;
  month: number; // 1..13
  day: number; // 1..30
}

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function toEthiopian(date: Date): EthiopianDate {
  const jdn = gregorianToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const r = (jdn - ETHIOPIC_EPOCH_OFFSET) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETHIOPIC_EPOCH_OFFSET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  return { year, month: Math.floor(n / 30) + 1, day: (n % 30) + 1 };
}

/** e.g. "ኅዳር 9 ቀን 2019 ዓ.ም" */
export function formatEthiopianAm(date: Date): string {
  const e = toEthiopian(date);
  return `${ETHIOPIAN_MONTHS_AM[e.month - 1]} ${e.day} ቀን ${e.year} ዓ.ም`;
}

/** e.g. "ኅዳር 9" */
export function formatEthiopianShortAm(date: Date): string {
  const e = toEthiopian(date);
  return `${ETHIOPIAN_MONTHS_AM[e.month - 1]} ${e.day}`;
}

/** e.g. "Hidar 9, 2019 E.C." */
export function formatEthiopianEn(date: Date): string {
  const e = toEthiopian(date);
  return `${ETHIOPIAN_MONTHS_EN[e.month - 1]} ${e.day}, ${e.year} E.C.`;
}

function jdnToGregorian(jdn: number): Date {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return new Date(year, month - 1, day);
}

/** Ethiopian date → Gregorian date (local midnight). */
export function fromEthiopian(year: number, month: number, day: number): Date {
  const jdn = ETHIOPIC_EPOCH_OFFSET + 365 * year + Math.floor(year / 4) + 30 * (month - 1) + day - 1;
  return jdnToGregorian(jdn);
}

/** Days in an Ethiopian month: 30, or 5/6 for Pagume (6 in the year before a Gregorian leap year). */
export function ethiopianMonthLength(year: number, month: number): number {
  if (month < 13) return 30;
  return year % 4 === 3 ? 6 : 5;
}
