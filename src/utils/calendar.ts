import { format } from "date-fns";

export type CalendarEvent = {
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  location?: string;
  description?: string;
};

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

function formatICSDate(date: Date) {
  // UTC format per RFC5545
  const yyyy = date.getUTCFullYear();
  const MM = pad(date.getUTCMonth() + 1);
  const dd = pad(date.getUTCDate());
  const HH = pad(date.getUTCHours());
  const mm = pad(date.getUTCMinutes());
  const ss = pad(date.getUTCSeconds());
  return `${yyyy}${MM}${dd}T${HH}${mm}${ss}Z`;
}

export function buildICS(event: CalendarEvent) {
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2)}@ink-to-calendar`;
  const dtstamp = formatICSDate(new Date());
  const dtstart = event.allDay
    ? format(event.start, "yyyyMMdd")
    : formatICSDate(event.start);
  const dtend = event.end
    ? event.allDay
      ? format(event.end, "yyyyMMdd")
      : formatICSDate(event.end)
    : undefined;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ink to Everywhere//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    event.allDay ? `DTSTART;VALUE=DATE:${dtstart}` : `DTSTART:${dtstart}`,
    dtend ? (event.allDay ? `DTEND;VALUE=DATE:${dtend}` : `DTEND:${dtend}`) : undefined,
    `SUMMARY:${escapeText(event.title || "New Event")}`,
    event.location ? `LOCATION:${escapeText(event.location)}` : undefined,
    event.description ? `DESCRIPTION:${escapeText(event.description)}` : undefined,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean) as string[];

  return lines.join("\r\n");
}

function escapeText(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function downloadICS(event: CalendarEvent, filename = "event.ics") {
  const ics = buildICS(event);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function createGoogleCalendarUrl(event: CalendarEvent) {
  const base = "https://calendar.google.com/calendar/render?action=TEMPLATE";
  const params = new URLSearchParams();
  params.set("text", event.title || "New Event");
  if (event.description) params.set("details", event.description);
  if (event.location) params.set("location", event.location);

  const start = event.allDay
    ? format(event.start, "yyyyMMdd")
    : format(event.start, "yyyyMMdd'T'HHmmss");
  const end = event.end
    ? event.allDay
      ? format(event.end, "yyyyMMdd")
      : format(event.end, "yyyyMMdd'T'HHmmss")
    : undefined;

  // Google expects local times without timezone and adds user's TZ; all-day uses date only
  params.set("dates", end ? `${start}/${end}` : start);
  return `${base}&${params.toString()}`;
}
