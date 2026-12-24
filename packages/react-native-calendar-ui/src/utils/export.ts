import type { CalendarEvent } from "../types/events";
import { addDays } from "./date-math";
import { toDate, toDateString } from "./date-string";

export interface ExportOptions {
  /** Calendar name */
  title?: string;
  /** Calendar description */
  description?: string;
  /** Location of the events that have none in `metadata.location` */
  location?: string;
}

export function exportToICS(
  events: CalendarEvent[],
  options: ExportOptions = {}
): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//react-native-calendar-ui//EN",
    "CALSCALE:GREGORIAN",
  ];
  if (options.title) {
    lines.push(`X-WR-CALNAME:${escapeICSText(options.title)}`);
  }
  if (options.description) {
    lines.push(`X-WR-CALDESC:${escapeICSText(options.description)}`);
  }
  const dtstamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");

  events.forEach((event) => {
    const location = event.metadata?.location ?? options.location;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeICSText(event.id || generateUID())}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;VALUE=DATE:${formatICSDate(event.date)}`);
    // The end of an all-day event is the first day after it.
    lines.push(`DTEND;VALUE=DATE:${formatICSDate(addDays(event.date, 1))}`);
    lines.push(`SUMMARY:${escapeICSText(event.label || "Event")}`);
    if (event.metadata?.description) {
      lines.push(`DESCRIPTION:${escapeICSText(event.metadata.description)}`);
    }
    if (location) {
      lines.push(`LOCATION:${escapeICSText(location)}`);
    }
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return lines.map((line) => `${foldICSLine(line)}\r\n`).join("");
}

export function exportToJSON(events: CalendarEvent[]): string {
  return JSON.stringify(events, null, 2);
}

export function importFromJSON(json: string): CalendarEvent[] {
  const parsed = JSON.parse(json);
  return Array.isArray(parsed)
    ? parsed.map((e) => ({
        ...e,
        date: toDate(e.date),
      }))
    : [];
}

function formatICSDate(date: Date): string {
  return toDateString(date).replace(/-/g, "");
}

function escapeICSText(value: unknown): string {
  return String(value)
    .replace(/[\\;,]/g, "\\$&")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** RFC 5545 limits a line to 75 bytes; a continuation starts with a space. */
function foldICSLine(line: string): string {
  let folded = "";
  let bytes = 0;
  for (const char of line) {
    const code = char.codePointAt(0)!;
    const size = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
    if (bytes + size > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += char;
    bytes += size;
  }
  return folded;
}

function generateUID(): string {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .substr(2, 9)}@react-native-calendar-ui`;
}
