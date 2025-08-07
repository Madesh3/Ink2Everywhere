import { useMemo, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { parseTextToEvents } from "@/utils/nlp";
import { EventCard } from "./EventCard";
import { runShortcutWithText } from "@/utils/shortcuts";

export const ChatCalendarInput = () => {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState("");

  const events = useMemo(() => (submitted ? parseTextToEvents(submitted) : []), [submitted]);

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Type it naturally</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Final exam on August 23 at 6 PM in Room 204"
            rows={4}
          />
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button
            variant="hero"
            onClick={() => setSubmitted(input.trim())}
            disabled={!input.trim()}
          >
            Parse & suggest events
          </Button>
          <Button
            variant="secondary"
            onClick={() => runShortcutWithText(input.trim())}
            disabled={!input.trim()}
          >
            Send to Reminders
          </Button>
          <Button variant="ghost" onClick={() => { setInput(""); setSubmitted(""); }}>
            Clear
          </Button>
        </CardFooter>
      </Card>

      {events.length > 0 && (
        <div className="grid gap-4">
          {events.map((e, i) => (
            <EventCard key={i} initial={e} />
          ))}
        </div>
      )}
    </div>
  );
};
