import { useMemo, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { createGoogleCalendarUrl, downloadICS, CalendarEvent } from "@/utils/calendar";

function toLocalInputValue(date: Date) {
  // yyyy-MM-ddTHH:mm for datetime-local
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const yyyy = date.getFullYear();
  const MM = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const HH = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${yyyy}-${MM}-${dd}T${HH}:${mm}`;
}

function fromLocalInputValue(v: string) {
  return new Date(v);
}

export type EventCardProps = {
  initial: CalendarEvent;
};

export const EventCard = ({ initial }: EventCardProps) => {
  const [title, setTitle] = useState(initial.title || "New Event");
  const [allDay, setAllDay] = useState(!!initial.allDay);
  const [start, setStart] = useState<Date>(initial.start);
  const [end, setEnd] = useState<Date | undefined>(initial.end);

  const event: CalendarEvent = useMemo(
    () => ({ title, start, end, allDay }),
    [title, start, end, allDay]
  );

  const googleUrl = useMemo(() => createGoogleCalendarUrl(event), [event]);

  return (
    <Card className="w-full border-border/60">
      <CardHeader>
        <CardTitle className="text-lg">Event suggestion</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="grid gap-1">
            <Label htmlFor="allDay">All day</Label>
            <Switch id="allDay" checked={allDay} onCheckedChange={(v) => setAllDay(v)} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Start</Label>
            {allDay ? (
              <Input
                type="date"
                value={toLocalInputValue(start).slice(0, 10)}
                onChange={(e) => setStart(new Date(`${e.target.value}T00:00`))}
              />
            ) : (
              <Input
                type="datetime-local"
                value={toLocalInputValue(start)}
                onChange={(e) => setStart(fromLocalInputValue(e.target.value))}
              />
            )}
          </div>

          <div className="grid gap-2">
            <Label>End</Label>
            {allDay ? (
              <Input
                type="date"
                value={end ? toLocalInputValue(end).slice(0, 10) : toLocalInputValue(start).slice(0, 10)}
                onChange={(e) => setEnd(new Date(`${e.target.value}T00:00`))}
              />
            ) : (
              <Input
                type="datetime-local"
                value={toLocalInputValue(end || start)}
                onChange={(e) => setEnd(fromLocalInputValue(e.target.value))}
              />
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <a href={googleUrl} target="_blank" rel="noreferrer">
          <Button variant="hero">Add to Google Calendar</Button>
        </a>
        <Button variant="outline" onClick={() => downloadICS(event, `${title || "event"}.ics`)}>
          Download .ics (Apple/Outlook)
        </Button>
      </CardFooter>
    </Card>
  );
};
