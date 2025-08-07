import * as chrono from "chrono-node";
import { addHours } from "date-fns";
import type { CalendarEvent } from "./calendar";

function cleanTitle(original: string, matched: string): string {
  const cleaned = original.replace(matched, "").replace(/\s+/g, " ").trim();
  if (cleaned) return capitalize(cleaned);
  // Try to extract a simple noun phrase before prepositions
  const before = original.split(/\b(on|at|by|from|to|due|until|@)\b/i)[0]?.trim();
  return capitalize(before || "New Event");
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function parseTextToEvents(text: string): CalendarEvent[] {
  const results = chrono.parse(text, new Date(), { forwardDate: true });
  if (results.length === 0) return [];

  return results.map((r) => {
    const start = r.start.date();

    // Determine if a time was specified
    const hasTime = r.start.isCertain("hour") || r.start.isCertain("minute");
    let end: Date | undefined = undefined;

    if (r.end) {
      end = r.end.date();
    } else if (hasTime) {
      end = addHours(start, 1);
    }

    // Attempt to get a title
    const title = cleanTitle(text, r.text);

    return {
      title,
      start,
      end,
      allDay: !hasTime,
    } satisfies CalendarEvent;
  });
}
