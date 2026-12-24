import type { LocaleConfig, WeekStartDay } from "../types/locale";
import { DEFAULT_LOCALE } from "../types/locale";

const RTL_LANGUAGES = ["ar", "fa", "he", "ps", "ur"];

// Unicode CLDR 48 week data. Hermes has no `Intl.Locale`, so it cannot be read at runtime.
const SUNDAY_REGIONS =
  "AG AS BD BR BS BT BU BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY RH SA SG SV TH TT TW UM US VE VI WS YD YE ZA ZW";
const SATURDAY_REGIONS = "AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY";

// The same data for a language without a region.
const SUNDAY_LANGUAGES =
  "aa af am as bho bn brx ccp ceb chr doi dz en fil gn gu haw he hi id is ja jv ki km kn ko kok ks lo mai ml mni mr mt my nd ne nso nv om or pa pt qu raj sa sat sd sm sn ss st su ta te th ti tl tn ts ur ve xh yue zh-Hant zu".split(
    " "
  );
const SATURDAY_LANGUAGES = ["ar", "ckb", "fa", "kab", "ps"];

function getFirstWeekday(locale: string): WeekStartDay {
  // Without extensions, such as "-u-ca-gregory".
  const [language, ...subtags] = locale.split(/-[a-z0-9]-/i)[0].split("-");
  const region = subtags
    .find((subtag) => /^([a-z]{2}|\d{3})$/i.test(subtag))
    ?.toUpperCase();
  if (region) {
    if (SUNDAY_REGIONS.includes(region)) return 0;
    if (SATURDAY_REGIONS.includes(region)) return 6;
    return region === "MV" ? 5 : 1;
  }
  if (
    SUNDAY_LANGUAGES.includes(language) ||
    SUNDAY_LANGUAGES.includes(`${language}-${subtags[0]}`)
  ) {
    return 0;
  }
  return SATURDAY_LANGUAGES.includes(language) ? 6 : 1;
}

const localeCache = new Map<string, LocaleConfig>();

export function getLocaleConfig(locale?: string): LocaleConfig {
  const localeKey = locale || DEFAULT_LOCALE.locale!;

  if (localeCache.has(localeKey)) {
    return localeCache.get(localeKey)!;
  }

  const config: LocaleConfig = {
    locale: localeKey,
    firstDayOfWeek: DEFAULT_LOCALE.firstDayOfWeek,
    weekNumbering: DEFAULT_LOCALE.weekNumbering,
    direction: DEFAULT_LOCALE.direction,
  };

  const formatter = new Intl.DateTimeFormat(localeKey, { month: "long" });
  const monthNames: string[] = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date(2024, i, 1);
    monthNames.push(formatter.format(date));
  }
  config.monthNames = monthNames;

  const shortMonthFormatter = new Intl.DateTimeFormat(localeKey, {
    month: "short",
  });
  const monthNamesShort: string[] = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date(2024, i, 1);
    monthNamesShort.push(shortMonthFormatter.format(date));
  }
  config.monthNamesShort = monthNamesShort;

  const dayFormatter = new Intl.DateTimeFormat(localeKey, {
    weekday: "long",
  });
  const dayNames: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(2024, 0, i);
    dayNames.push(dayFormatter.format(date));
  }
  config.dayNames = dayNames;

  const shortDayFormatter = new Intl.DateTimeFormat(localeKey, {
    weekday: "short",
  });
  const dayNamesShort: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(2024, 0, i);
    dayNamesShort.push(shortDayFormatter.format(date));
  }
  config.dayNamesShort = dayNamesShort;

  if (RTL_LANGUAGES.includes(localeKey.split("-")[0])) {
    config.direction = "rtl";
  }
  config.firstDayOfWeek = getFirstWeekday(localeKey);

  localeCache.set(localeKey, config);
  return config;
}

export function getLocalizedMonthName(
  month: number,
  locale?: string,
  short: boolean = false
): string {
  const config = getLocaleConfig(locale);
  const names = short ? config.monthNamesShort : config.monthNames;
  return (
    names?.[month] ||
    new Intl.DateTimeFormat(locale, { month: short ? "short" : "long" }).format(
      new Date(2024, month, 1)
    )
  );
}

export function getLocalizedDayName(
  day: number,
  locale?: string,
  short: boolean = false
): string {
  const config = getLocaleConfig(locale);
  const names = short ? config.dayNamesShort : config.dayNames;
  return (
    names?.[day] ||
    new Intl.DateTimeFormat(locale, {
      weekday: short ? "short" : "long",
    }).format(new Date(2024, 0, day))
  );
}

export function adjustDaysForWeekStart(
  days: string[],
  firstDayOfWeek: WeekStartDay
): string[] {
  if (firstDayOfWeek === 0) return days;
  return [...days.slice(firstDayOfWeek), ...days.slice(0, firstDayOfWeek)];
}

export function getISOWeekNumber(date: Date): number {
  const target = new Date(date.valueOf());
  const dayNumber = (date.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNumber + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  return 1 + Math.round((firstThursday - target.valueOf()) / 604800000);
}
