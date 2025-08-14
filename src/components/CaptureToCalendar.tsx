import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { EventCard } from "./EventCard";
import { parseTextToEvents } from "@/utils/nlp";
import { parseTextToTodos, addTodosFromCapture } from "@/utils/todoParser";
import Tesseract from "tesseract.js";
import { runShortcutWithText } from "@/utils/shortcuts";

export const CaptureToCalendar = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleFile = useCallback(async (f: File | null) => {
    if (!f) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    setImageUrl(url);
    setLoading(true);
    setOcrText("");
    try {
      const { data } = await Tesseract.recognize(f, "eng");
      setOcrText(data.text || "");
      toast({ title: "Scan complete", description: "We extracted text from your note." });
    } catch (e) {
      console.error(e);
      toast({ title: "Scan failed", description: "Please try another photo.", variant: "destructive" as any });
    } finally {
      setLoading(false);
    }
  }, []);

  const events = useMemo(() => {
    if (!ocrText) return [] as ReturnType<typeof parseTextToEvents>;
    const lines = ocrText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed = lines.flatMap((l) => parseTextToEvents(l));

    // Deduplicate naive (title + start time)
    const seen = new Set<string>();
    const deduped = parsed.filter((e) => {
      const key = `${e.title}-${e.start.getTime()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return deduped;
  }, [ocrText]);

  const todoItems = useMemo(() => {
    if (!ocrText) return [];
    return parseTextToTodos(ocrText);
  }, [ocrText]);

  const handleAddToTodoList = () => {
    addTodosFromCapture(todoItems);
    toast({ title: "Added to to-do list", description: `${todoItems.length} tasks added.` });
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Snap your notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Handwritten note for OCR"
              className="max-h-80 w-auto rounded-md border border-border object-contain"
              loading="lazy"
            />
          )}
          {loading && <p className="text-muted-foreground">Scanning your note…</p>}
          {!loading && ocrText && (
            <div className="grid gap-2">
              <LabelText>Extracted text</LabelText>
              <pre className="max-h-48 overflow-auto rounded-md bg-muted/50 p-3 text-sm text-muted-foreground whitespace-pre-wrap">{ocrText}</pre>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex gap-2 justify-end">
          {todoItems.length > 0 && (
            <Button
              onClick={handleAddToTodoList}
              disabled={loading}
            >
              Add to To-do List
            </Button>
          )}
          {ocrText && (
            <Button
              variant="secondary"
              onClick={() => runShortcutWithText(ocrText.trim())}
              disabled={loading || !ocrText.trim()}
            >
              Send to Reminders
            </Button>
          )}
          {file && (
            <Button variant="outline" onClick={() => handleFile(file)} disabled={loading}>
              {loading ? "Rescanning…" : "Rescan"}
            </Button>
          )}
        </CardFooter>
      </Card>

      <Separator />

      {events.length > 0 ? (
        <div className="grid gap-4">
          {events.map((e, i) => (
            <EventCard key={i} initial={e} />
          ))}
        </div>
      ) : (
        !loading && (
          <p className="text-muted-foreground">No dates detected yet. Try a clearer photo or adjust lighting.</p>
        )
      )}
    </div>
  );
};

const LabelText = ({ children }: { children: React.ReactNode }) => (
  <span className="text-xs uppercase tracking-wide text-muted-foreground">{children}</span>
);
