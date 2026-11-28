import type { BookPage, BookSettings, BookSize, BookType, Memory, PageBackground, PageLayout, Trip } from '../../api/types';
import { computeCoverage } from '../../lib/coverage';
import { ETHIOPIAN_MONTHS_AM, ETHIOPIAN_MONTHS_EN, ethiopianMonthLength, formatEthiopianAm, fromEthiopian, toEthiopian } from '../../lib/ethiopianDate';
import { regionName } from '../../lib/regions';

export interface LayoutDef {
  id: PageLayout;
  label: string;
  am: string;
  photos: string[];
  texts: string[];
}

export const LAYOUTS: LayoutDef[] = [
  { id: 'cover', label: 'Cover', am: 'ሽፋን', photos: ['p1'], texts: ['kicker', 'title', 'subtitle'] },
  { id: 'title', label: 'Chapter title', am: 'ርዕስ', photos: [], texts: ['kicker', 'title', 'body'] },
  { id: 'full-photo', label: 'Full photo', am: 'ሙሉ ፎቶ', photos: ['p1'], texts: ['caption'] },
  { id: 'photo-text', label: 'Photo + story', am: 'ፎቶና ታሪክ', photos: ['p1'], texts: ['heading', 'meta', 'body'] },
  { id: 'two-photos', label: 'Two photos', am: 'ሁለት ፎቶ', photos: ['p1', 'p2'], texts: ['caption'] },
  { id: 'grid-3', label: 'Three photos', am: 'ሦስት ፎቶ', photos: ['p1', 'p2', 'p3'], texts: ['caption'] },
  { id: 'story', label: 'Story', am: 'ታሪክ', photos: [], texts: ['heading', 'body'] },
  { id: 'map', label: 'Coverage map', am: 'የጉዞ ካርታ', photos: [], texts: ['heading', 'body'] },
];

export const layoutDef = (id: PageLayout) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[3];

export const BACKGROUNDS: { id: PageBackground; label: string; swatch: string }[] = [
  { id: 'white', label: 'White', swatch: '#FFFFFF' },
  { id: 'cream', label: 'Cream', swatch: '#F8F1E1' },
  { id: 'green', label: 'Highland green', swatch: '#0B3D23' },
  { id: 'tibeb', label: 'Tibeb border', swatch: 'repeating-linear-gradient(90deg,#078930 0 6px,#FCDD09 6px 12px,#DA121A 12px 18px)' },
];

/** Page width / height for each book size. */
export const PAGE_RATIO: Record<BookSize, number> = {
  'a4-landscape': 297 / 210,
  'a4-portrait': 210 / 297,
  'a5-portrait': 148 / 210,
  square: 1,
};

export const PAGE_MM: Record<BookSize, [number, number]> = {
  'a4-landscape': [297, 210],
  'a4-portrait': [210, 297],
  'a5-portrait': [148, 210],
  square: [200, 200],
};

export const SIZE_LABEL: Record<BookSize, string> = {
  'a4-landscape': 'A4 landscape',
  'a4-portrait': 'A4 portrait',
  'a5-portrait': 'A5 portrait',
  square: '20 × 20 cm square',
};

export type BookGroup = 'trip' | 'life' | 'gift';

export const BOOK_GROUPS: { id: BookGroup; name: string; am: string }[] = [
  { id: 'trip', name: 'For a trip', am: 'ለጉዞ' },
  { id: 'life', name: 'For life moments', am: 'ለሕይወት ትዝታ' },
  { id: 'gift', name: 'Gifts and keepsakes', am: 'ለስጦታ' },
];

export interface BookTypeDef {
  id: BookType;
  name: string;
  am: string;
  spec: string;
  size: BookSize;
  thumb: string;
  band: boolean;
  group: BookGroup;
  popular?: boolean;
  isNew?: boolean;
  /** Small line above the title on the cover. */
  kicker: string;
  cover: BookSettings['cover'];
  /** Background of the memory pages. */
  pageBg: PageBackground;
  includeMap: boolean;
  closing: { heading: string; body: string } | null;
}

export const BOOK_TYPES: BookTypeDef[] = [
  { id: 'classic', name: 'Classic photo book', am: 'የፎቶ መጽሐፍ', spec: 'A4 landscape · big photos, short captions', size: 'a4-landscape', thumb: '#C4A27A', band: true, group: 'trip', popular: true,
    kicker: 'የጉዞ ትዝታዬ', cover: 'tibeb', pageBg: 'white', includeMap: true,
    closing: { heading: 'Until the next journey · እስከሚቀጥለው ጉዞ', body: 'Write a closing note to yourself, or to whoever reads this book one day.' } },
  { id: 'journal', name: 'Travel journal', am: 'የጉዞ ማስታወሻ', spec: 'A5 portrait · your stories with photos', size: 'a5-portrait', thumb: '#7E9A72', band: false, group: 'trip',
    kicker: 'የጉዞ ማስታወሻዬ', cover: 'minimal', pageBg: 'cream', includeMap: true,
    closing: { heading: 'Notes for next time · ለሚቀጥለው ጊዜ', body: 'What would you do again? What would you skip? Who should you call before you go back?' } },
  { id: 'atlas', name: 'Coverage atlas', am: 'የጉዞ አትላስ', spec: 'A4 portrait · maps and a chapter per region', size: 'a4-portrait', thumb: '#0B3D23', band: true, group: 'trip',
    kicker: 'የጉዞ አትላስ', cover: 'tibeb', pageBg: 'white', includeMap: true,
    closing: { heading: 'Still to explore · ገና የሚጎበኙ', body: 'List the regions and places still waiting for you.' } },
  { id: 'mini', name: 'Pocket mini', am: 'የኪስ መጽሐፍ', spec: '20 × 20 cm · one photo per page', size: 'square', thumb: '#D9B23F', band: false, group: 'trip',
    kicker: 'የጉዞ ትዝታዬ', cover: 'photo', pageBg: 'white', includeMap: false, closing: null },
  { id: 'family', name: 'Family album', am: 'የቤተሰብ አልበም', spec: 'A4 landscape · everyone in the family, one trip', size: 'a4-landscape', thumb: '#B5651D', band: true, group: 'life', isNew: true,
    kicker: 'የቤተሰባችን ጉዞ', cover: 'photo', pageBg: 'white', includeMap: true,
    closing: { heading: 'Our family, together · ቤተሰባችን በአንድነት', body: 'Write who was there, the funniest moment, and what the children will remember.' } },
  { id: 'wedding', name: 'Wedding & honeymoon', am: 'የሠርግና የጫጉላ ጉዞ', spec: 'A4 landscape · cream pages, big photos', size: 'a4-landscape', thumb: '#E8D8C0', band: false, group: 'life', isNew: true,
    kicker: 'የፍቅር ጉዟችን', cover: 'minimal', pageBg: 'cream', includeMap: false,
    closing: { heading: 'Our story continues · ታሪካችን ይቀጥላል', body: 'A note to each other, to read again on your anniversary.' } },
  { id: 'pilgrimage', name: 'Pilgrimage book', am: 'የመንፈሳዊ ጉዞ መጽሐፍ', spec: 'A5 portrait · Lalibela at Genna, Gishen, Timket and more', size: 'a5-portrait', thumb: '#5B2C1A', band: true, group: 'life', isNew: true,
    kicker: 'መንፈሳዊ ጉዞ', cover: 'tibeb', pageBg: 'cream', includeMap: true,
    closing: { heading: 'Blessings from the journey · የጉዞው በረከት', body: 'Write the prayers, the people you walked with, and what you are bringing home.' } },
  { id: 'kids', name: "Kids' travel diary", am: 'የልጆች የጉዞ ማስታወሻ', spec: '20 × 20 cm · big photos and fill-in pages', size: 'square', thumb: '#F2994A', band: false, group: 'life', isNew: true,
    kicker: 'የእኔ ጉዞ', cover: 'photo', pageBg: 'white', includeMap: true,
    closing: { heading: 'My favourite part was… · በጣም የወደድኩት…', body: 'Draw it or write it here!\n\n\n\nNext time I want to go to: ____________' } },
  { id: 'year', name: 'My year of travel', am: 'የዓመቱ ጉዞዎቼ', spec: 'A4 portrait · a chapter for each Ethiopian month', size: 'a4-portrait', thumb: '#2F6FB0', band: true, group: 'gift', isNew: true,
    kicker: 'የዓመቱ ጉዞዎቼ', cover: 'tibeb', pageBg: 'white', includeMap: true,
    closing: { heading: 'Next year · የሚቀጥለው ዓመት', body: 'Where do you want to be this time next year?' } },
  { id: 'calendar', name: 'Wall calendar', am: 'የግድግዳ ቀን መቁጠሪያ', spec: 'A4 landscape · 13 months with your photos and holidays', size: 'a4-landscape', thumb: '#DA121A', band: true, group: 'gift', isNew: true,
    kicker: 'ቀን መቁጠሪያ', cover: 'photo', pageBg: 'white', includeMap: false, closing: null },
  { id: 'custom', name: 'Custom request', am: 'የራስዎ ምርጫ', spec: 'Describe it, we design it for you', size: 'a4-landscape', thumb: '#F0ECE0', band: false, group: 'gift',
    kicker: 'የጉዞ ትዝታዬ', cover: 'tibeb', pageBg: 'white', includeMap: true, closing: null },
];

export const bookTypeDef = (id: BookType) => BOOK_TYPES.find((t) => t.id === id) ?? BOOK_TYPES[0];

export const newId = () => crypto.randomUUID();

export function blankPage(layout: PageLayout, background: PageBackground = 'white'): BookPage {
  return { id: newId(), layout, background, slots: {} };
}

/** Switching layout keeps slots with the same name (photos and text carry over). */
export function changeLayout(page: BookPage, layout: PageLayout): BookPage {
  const def = layoutDef(layout);
  const keep = new Set([...def.photos, ...def.texts]);
  const slots = Object.fromEntries(Object.entries(page.slots).filter(([k]) => keep.has(k)));
  // Carry text across differently named slots where it makes sense.
  if (!slots.heading && page.slots.title && def.texts.includes('heading')) slots.heading = page.slots.title;
  if (!slots.title && page.slots.heading && def.texts.includes('title')) slots.title = page.slots.heading;
  if (!slots.caption && page.slots.heading && def.texts.includes('caption')) slots.caption = page.slots.heading;
  return { ...page, layout, slots };
}

export function memoryMeta(m: Memory, ethiopianDates: boolean): string {
  const region = regionName(m.regionCode);
  const d = new Date(m.happenedAt);
  const date = ethiopianDates
    ? `${formatEthiopianAm(d)} · ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return [m.placeName, region?.en, date].filter(Boolean).join(' · ');
}

/** Pages for one memory: a photo + story page, then extra photos two at a time. */
export function pagesForMemory(m: Memory, settings: BookSettings, background: PageBackground = 'white'): BookPage[] {
  const photos = m.media.filter((x) => x.kind === 'PHOTO');
  const pages: BookPage[] = [{
    id: newId(), layout: 'photo-text', background, memoryId: m.id,
    slots: {
      ...(photos[0] ? { p1: photos[0].id } : {}),
      heading: m.title,
      meta: memoryMeta(m, settings.ethiopianDates),
      body: m.story ?? '',
    },
  }];
  const rest = photos.slice(1);
  for (let i = 0; i < rest.length; i += 2) {
    const pair = rest.slice(i, i + 2);
    pages.push({
      id: newId(), layout: pair.length === 2 ? 'two-photos' : 'full-photo', background, memoryId: m.id,
      slots: { p1: pair[0].id, ...(pair[1] ? { p2: pair[1].id } : {}), caption: m.title },
    });
  }
  return pages;
}

export function mapPageText(memories: Memory[]) {
  const cov = computeCoverage(memories);
  return {
    heading: 'My Ethiopia · የእኔ ኢትዮጵያ',
    body: `${cov.percent}% explored · ${cov.regionCount} of 14 regions · ${cov.placeCount} places`,
  };
}

/** Fixed Ethiopian holidays, by Ethiopian month and day. Fasika, Siklet and the Eid holidays move each year. */
const FIXED_HOLIDAYS: { month: number; day: number; am: string; en: string }[] = [
  { month: 1, day: 1, am: 'እንቁጣጣሽ', en: 'Enkutatash (New Year)' },
  { month: 1, day: 17, am: 'መስቀል', en: 'Meskel' },
  { month: 5, day: 11, am: 'ጥምቀት', en: 'Timket' },
  { month: 6, day: 23, am: 'የዓድዋ ድል', en: 'Adwa Victory Day' },
  { month: 8, day: 23, am: 'የሠራተኞች ቀን', en: 'Labour Day' },
  { month: 8, day: 27, am: 'የአርበኞች ቀን', en: "Patriots' Victory Day" },
  { month: 9, day: 20, am: 'ግንቦት 20', en: 'Derg Downfall Day' },
];

/** The Ethiopian year a new calendar should show: this year until Megabit, then next year. */
export function calendarYear(today = new Date()): number {
  const e = toEthiopian(today);
  return e.month >= 7 ? e.year + 1 : e.year;
}

const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** 13 month pages, each with a photo, the Gregorian dates it covers and its holidays. */
function calendarPages(year: number, photos: string[]): BookPage[] {
  // Genna is 7 January, which is Tahsas 29 or 28 depending on the year.
  const genna = toEthiopian(new Date(year + 8, 0, 7)); // Tahsas of year Y falls in January of Y + 8
  const holidays = [...FIXED_HOLIDAYS, { month: genna.month, day: genna.day, am: 'ገና', en: 'Genna (Christmas)' }];
  return ETHIOPIAN_MONTHS_AM.map((am, i) => {
    const month = i + 1;
    const start = fromEthiopian(year, month, 1);
    const end = fromEthiopian(year, month, ethiopianMonthLength(year, month));
    const here = holidays.filter((h) => h.month === month).sort((a, b) => a.day - b.day)
      .map((h) => `${am} ${h.day} (${shortDate(fromEthiopian(year, month, h.day))}) · ${h.am} · ${h.en}`);
    if (month === 8) here.push('Fasika (Easter) falls in Megabit or Miyazya: add the date for this year.');
    const photo = photos.length ? photos[i % photos.length] : undefined;
    return {
      id: newId(), layout: 'photo-text' as PageLayout, background: 'white' as PageBackground,
      slots: {
        ...(photo ? { p1: photo } : {}),
        heading: `${am} · ${ETHIOPIAN_MONTHS_EN[i]} ${year}`,
        meta: `${shortDate(start)} – ${shortDate(end)} ${end.getFullYear()}`,
        body: here.length ? here.join('\n') : 'Write your plans and birthdays for the month here.',
      },
    };
  });
}

/** The "auto-create" button: a first draft shaped by the book type, from a trip's memories. */
export function autoGenerate(opts: { title: string; travelerName: string; trip?: Trip; memories: Memory[]; settings: BookSettings; bookType?: BookType }): BookPage[] {
  const { title, travelerName, trip, settings } = opts;
  const def = bookTypeDef(opts.bookType ?? 'classic');
  const memories = [...opts.memories].sort((a, b) => a.happenedAt.localeCompare(b.happenedAt));
  const allPhotos = memories.flatMap((m) => m.media).filter((x) => x.kind === 'PHOTO');
  const firstPhoto = allPhotos[0];
  const coverBg: PageBackground = settings.cover === 'minimal' ? 'cream' : settings.cover === 'tibeb' ? 'green' : 'white';
  const first = memories[0] ? new Date(memories[0].happenedAt) : new Date();

  if (def.id === 'calendar') {
    const year = calendarYear();
    return [
      { id: newId(), layout: 'cover', background: coverBg,
        slots: { ...(firstPhoto ? { p1: firstPhoto.id } : {}), kicker: def.kicker, title: `${year} ዓ.ም`, subtitle: `${travelerName} · ${trip?.name ?? 'Our Ethiopia'}` } },
      ...calendarPages(year, allPhotos.map((p) => p.id)),
    ];
  }

  const pages: BookPage[] = [
    {
      id: newId(), layout: 'cover', background: coverBg,
      slots: { ...(firstPhoto ? { p1: firstPhoto.id } : {}), kicker: def.kicker, title, subtitle: `${travelerName} · ${formatEthiopianAm(first)}` },
    },
    {
      id: newId(), layout: 'title', background: 'tibeb',
      slots: {
        kicker: trip?.startDate ? `${trip.startDate}${trip.endDate ? ` – ${trip.endDate}` : ''}` : def.id === 'year' ? `${toEthiopian(first).year} ዓ.ም` : 'A journey through Ethiopia',
        title: trip?.name ?? title,
        body: trip?.description ?? `${memories.length} memories from ${new Set(memories.map((m) => m.placeName).filter(Boolean)).size} places.`,
      },
    },
  ];

  if (def.id === 'kids') {
    pages.push({ id: newId(), layout: 'story', background: 'cream',
      slots: { heading: 'My travel passport · የጉዞ ፓስፖርቴ', body: 'My name: ____________\nI am ____ years old\nI travelled with: ____________\nThe best food I ate: ____________\nAn animal I saw: ____________' } });
  }

  if (def.id === 'year') {
    // A chapter page for every Ethiopian month that has memories.
    let key = '';
    for (const m of memories) {
      const e = toEthiopian(new Date(m.happenedAt));
      const k = `${e.year}-${e.month}`;
      if (k !== key) {
        key = k;
        const count = memories.filter((x) => { const y = toEthiopian(new Date(x.happenedAt)); return y.year === e.year && y.month === e.month; }).length;
        pages.push({ id: newId(), layout: 'title', background: 'green',
          slots: { kicker: `${e.year} ዓ.ም`, title: `${ETHIOPIAN_MONTHS_AM[e.month - 1]} · ${ETHIOPIAN_MONTHS_EN[e.month - 1]}`, body: `${count} memor${count === 1 ? 'y' : 'ies'}` } });
      }
      pages.push(...pagesForMemory(m, settings, def.pageBg));
    }
  } else if (def.id === 'mini') {
    // One photo per page, captioned.
    for (const m of memories) {
      const photos = m.media.filter((x) => x.kind === 'PHOTO');
      if (!photos.length) { pages.push(...pagesForMemory(m, settings, def.pageBg)); continue; }
      for (const p of photos) pages.push({ id: newId(), layout: 'full-photo', background: def.pageBg, memoryId: m.id, slots: { p1: p.id, caption: m.title } });
    }
  } else {
    for (const m of memories) pages.push(...pagesForMemory(m, settings, def.pageBg));
  }

  if (settings.includeMap) pages.push({ id: newId(), layout: 'map', background: 'cream', slots: mapPageText(memories) });
  if (def.closing) pages.push({ id: newId(), layout: 'story', background: 'tibeb', slots: { ...def.closing } });
  return pages;
}

/** Cover alone, then pages in pairs, like an open book. */
export function spreadsOf(pages: BookPage[]): number[][] {
  if (!pages.length) return [];
  const spreads: number[][] = [[0]];
  for (let i = 1; i < pages.length; i += 2) spreads.push(i + 1 < pages.length ? [i, i + 1] : [i]);
  return spreads;
}

export const DEFAULT_SETTINGS: BookSettings = {
  size: 'a4-landscape', cover: 'tibeb', finish: 'hard', language: 'both', includeMap: true, ethiopianDates: true,
};
