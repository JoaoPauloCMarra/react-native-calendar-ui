import { useState, useMemo, useCallback } from "react";
import type { CalendarEvent } from "../types/events";
import type { LocaleConfig } from "../types/locale";
import type { CalendarTheme } from "../types/theme";
import { getCalendarDays } from "../utils/calendar-grid";
import { getEventsForDate, hasEvents } from "../utils/events";
import { getTheme, useSystemTheme } from "../utils/theme";
import { isSameDate } from "../utils/date-comparison";
import { createDateDisabledCheck } from "../utils/date-rules";
import { toDateString } from "../utils/date-string";
import type { CalendarDay } from "../types/calendar";

export interface UseCalendarEnhancedOptions {
  initialYear?: number;
  initialMonth?: number;
  initialSelectedDate?: Date;
  /** `dateString` is the local day as YYYY-MM-DD. Store this one, not `toISOString()`. */
  onDateSelect?: (date: Date, dateString: string) => void;
  onMonthChange?: (year: number, month: number) => void;
  events?: CalendarEvent[];
  locale?: LocaleConfig;
  theme?: CalendarTheme;
  themeMode?: "light" | "dark" | "auto";
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  disabledDaysOfWeek?: number[];
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday (default)..6 = Saturday. Pass `locale.firstDayOfWeek` to follow a locale */
  firstDayOfWeek?: number;
  /** @deprecated Has no effect. Use `getWeekNumber` or `getISOWeekNumber`. */
  showWeekNumbers?: boolean;
}

export interface UseCalendarEnhancedReturn {
  year: number;
  month: number;
  days: CalendarDay[];
  selectedDate: Date | null;
  previousMonth: () => void;
  nextMonth: () => void;
  goToMonth: (year: number, month: number) => void;
  goToToday: () => void;
  selectDate: (date: Date) => void;
  isDateSelected: (date: Date) => boolean;
  isToday: (date: Date) => boolean;
  isDateDisabled: (date: Date) => boolean;
  getEventsForDate: (date: Date) => CalendarEvent[];
  hasEvents: (date: Date) => boolean;
  theme: CalendarTheme;
}

export function useCalendarEnhanced(
  options: UseCalendarEnhancedOptions = {}
): UseCalendarEnhancedReturn {
  const now = new Date();
  const {
    initialYear = now.getFullYear(),
    initialMonth = now.getMonth(),
    initialSelectedDate = null,
    onDateSelect,
    onMonthChange,
    events = [],
    themeMode = "light",
    minDate,
    maxDate,
    disabledDates,
    disabledDaysOfWeek,
    isDateDisabled: customIsDateDisabled,
    firstDayOfWeek = 0,
  } = options;

  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    initialSelectedDate
  );

  const systemTheme = useSystemTheme();
  const mode = themeMode === "auto" ? systemTheme : themeMode;
  const theme = useMemo(
    () => getTheme(mode, options.theme),
    [mode, options.theme]
  );

  const days = useMemo(
    () => getCalendarDays(year, month, firstDayOfWeek),
    [year, month, firstDayOfWeek]
  );

  const previousMonth = useCallback(() => {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
      onMonthChange?.(year - 1, 11);
    } else {
      setMonth(month - 1);
      onMonthChange?.(year, month - 1);
    }
  }, [year, month, onMonthChange]);

  const nextMonth = useCallback(() => {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
      onMonthChange?.(year + 1, 0);
    } else {
      setMonth(month + 1);
      onMonthChange?.(year, month + 1);
    }
  }, [year, month, onMonthChange]);

  const goToMonth = useCallback(
    (newYear: number, newMonth: number) => {
      setYear(newYear);
      setMonth(newMonth);
      onMonthChange?.(newYear, newMonth);
    },
    [onMonthChange]
  );

  const isDateDisabledCheck = useMemo(
    () =>
      createDateDisabledCheck({
        minDate,
        maxDate,
        disabledDates,
        disabledDaysOfWeek,
        isDateDisabled: customIsDateDisabled,
      }),
    [minDate, maxDate, disabledDates, disabledDaysOfWeek, customIsDateDisabled]
  );

  const selectDate = useCallback(
    (date: Date) => {
      if (isDateDisabledCheck(date)) {
        return;
      }
      setSelectedDate(date);
      onDateSelect?.(date, toDateString(date));
    },
    [onDateSelect, isDateDisabledCheck]
  );

  const goToToday = useCallback(() => {
    const today = new Date();
    goToMonth(today.getFullYear(), today.getMonth());
    selectDate(today);
  }, [goToMonth, selectDate]);

  const isDateSelected = useCallback(
    (date: Date) => {
      if (!selectedDate) return false;
      return isSameDate(date, selectedDate);
    },
    [selectedDate]
  );

  const isToday = useCallback((date: Date) => {
    return isSameDate(date, new Date());
  }, []);

  const getEventsForDateCallback = useCallback(
    (date: Date) => {
      return getEventsForDate(events, date);
    },
    [events]
  );

  const hasEventsCallback = useCallback(
    (date: Date) => {
      return hasEvents(events, date);
    },
    [events]
  );

  return {
    year,
    month,
    days,
    selectedDate,
    previousMonth,
    nextMonth,
    goToMonth,
    goToToday,
    selectDate,
    isDateSelected,
    isToday,
    isDateDisabled: isDateDisabledCheck,
    getEventsForDate: getEventsForDateCallback,
    hasEvents: hasEventsCallback,
    theme,
  };
}
