import { exportToICS, exportToJSON, importFromJSON } from "../export";
import type { CalendarEvent } from "../../types/events";

describe("Export Utilities", () => {
  const mockEvents: CalendarEvent[] = [
    { id: "1", date: new Date(2024, 0, 15), label: "Event 1" },
    { id: "2", date: new Date(2024, 0, 20), label: "Event 2" },
  ];

  describe("exportToICS", () => {
    it("should export events to ICS format", () => {
      const ics = exportToICS(mockEvents);
      expect(ics).toContain("BEGIN:VCALENDAR");
      expect(ics).toContain("END:VCALENDAR");
      expect(ics).toContain("BEGIN:VEVENT");
      expect(ics).toContain("END:VEVENT");
      expect(ics).toContain("Event 1");
      expect(ics).toContain("Event 2");
    });

    it("should include event metadata", () => {
      const eventsWithMetadata: CalendarEvent[] = [
        {
          id: "1",
          date: new Date(2024, 0, 15),
          label: "Meeting",
          metadata: {
            description: "Team meeting",
            location: "Office",
          },
        },
      ];
      const ics = exportToICS(eventsWithMetadata);
      expect(ics).toContain("Team meeting");
      expect(ics).toContain("Office");
    });

    it("should generate UID for events without ID", () => {
      const eventsWithoutId: CalendarEvent[] = [
        {
          date: new Date(2024, 0, 15),
          label: "Event without ID",
        },
      ];
      const ics = exportToICS(eventsWithoutId);
      expect(ics).toContain("UID:");
      expect(ics).toContain("@react-native-calendar-ui");
    });
  });

  describe("exportToJSON", () => {
    it("should export events to JSON format", () => {
      const json = exportToJSON(mockEvents);
      const parsed = JSON.parse(json);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed).toHaveLength(2);
    });
  });

  describe("importFromJSON", () => {
    it("should import events from JSON", () => {
      const json = exportToJSON(mockEvents);
      const imported = importFromJSON(json);
      expect(imported).toHaveLength(2);
      expect(imported[0].label).toBe("Event 1");
    });

    it("should throw on invalid JSON", () => {
      expect(() => importFromJSON("invalid json")).toThrow();
    });

    it("should convert date strings to Date objects", () => {
      const json = exportToJSON(mockEvents);
      const imported = importFromJSON(json);
      expect(imported[0].date).toBeInstanceOf(Date);
    });
  });

  describe("valid iCalendar output", () => {
    const lines = (events: CalendarEvent[], options = {}) =>
      exportToICS(events, options).split("\r\n");

    it("writes all-day events that end on the next day", () => {
      const out = lines([
        { id: "ny", date: new Date(2026, 11, 31, 22, 0), label: "Party" },
      ]);
      expect(out).toContain("DTSTART;VALUE=DATE:20261231");
      expect(out).toContain("DTEND;VALUE=DATE:20270101");
      expect(out.some((l) => /^DTSTAMP:\d{8}T\d{6}Z$/.test(l))).toBe(true);
      expect(out[out.length - 1]).toBe("");
    });

    it("escapes text", () => {
      const out = lines([
        {
          id: "1",
          date: new Date(2026, 0, 1),
          label: "Lunch, drinks; C:\\temp",
          metadata: { description: "Line one\r\nLine two\rLine three" },
        },
      ]);
      expect(out).toContain("SUMMARY:Lunch\\, drinks\\; C:\\\\temp");
      expect(out).toContain("DESCRIPTION:Line one\\nLine two\\nLine three");
    });

    it("folds long lines at 75 bytes without splitting a character", () => {
      const label = "São Paulo 日本 🎉 ".repeat(12);
      const out = exportToICS([{ id: "1", date: new Date(2026, 0, 1), label }]);
      out.split("\r\n").forEach((line) => {
        expect(unescape(encodeURIComponent(line)).length).toBeLessThanOrEqual(75);
      });
      expect(out.replace(/\r\n /g, "")).toContain(`SUMMARY:${label}`);
    });

    it("uses the export options", () => {
      const out = lines(
        [
          { id: "1", date: new Date(2026, 0, 1) },
          { id: "2", date: new Date(2026, 0, 2), metadata: { location: "Rio" } },
        ],
        { title: "Trips", description: "All trips", location: "Home" }
      );
      expect(out).toContain("X-WR-CALNAME:Trips");
      expect(out).toContain("X-WR-CALDESC:All trips");
      expect(out).toContain("LOCATION:Home");
      expect(out).toContain("LOCATION:Rio");
    });
  });

  it("JSON round-trips to the same moment and day", () => {
    const [event] = importFromJSON(exportToJSON(mockEvents));
    expect(event).toEqual(mockEvents[0]);
  });
});
