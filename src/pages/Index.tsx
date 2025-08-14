import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ChatCalendarInput } from "@/components/ChatCalendarInput";
import { CaptureToCalendar } from "@/components/CaptureToCalendar";
import { TodoList } from "@/components/TodoList";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-accent/20 to-background">
      <header className="container py-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Ink to Calendar — Smart OCR + Natural Input</h1>
          <p className="text-lg text-muted-foreground">Snap your handwritten notes or just type a sentence. We’ll detect dates, times, and create events ready for Google or Apple Calendar.</p>
          <div className="flex items-center justify-center gap-3">
            <a href="#chat">
              <Button variant="hero" size="lg">Try chat input</Button>
            </a>
            <a href="#capture">
              <Button variant="outline" size="lg">Scan a note</Button>
            </a>
          </div>
        </div>
      </header>

      <main className="container pb-16">
        <Tabs defaultValue="chat" className="mx-auto max-w-4xl">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="chat" id="chat">Chat input</TabsTrigger>
            <TabsTrigger value="capture" id="capture">Photo capture</TabsTrigger>
            <TabsTrigger value="todos" id="todos">To-do List</TabsTrigger>
          </TabsList>
          <Separator className="my-6" />
          <TabsContent value="chat">
            <section aria-labelledby="chat-title">
              <h2 id="chat-title" className="sr-only">Chat input to calendar</h2>
              <ChatCalendarInput />
            </section>
          </TabsContent>
          <TabsContent value="capture">
            <section aria-labelledby="capture-title">
              <h2 id="capture-title" className="sr-only">Capture handwritten notes to calendar</h2>
              <CaptureToCalendar />
            </section>
          </TabsContent>
          <TabsContent value="todos">
            <section aria-labelledby="todos-title">
              <h2 id="todos-title" className="sr-only">To-do list</h2>
              <TodoList />
            </section>
          </TabsContent>
        </Tabs>
      </main>
      
      <footer className="mt-16 pb-8 text-center">
        <p className="text-sm text-muted-foreground">
          made by{" "}
          <span className="font-medium text-orange-500">
            The Half orange project 🍊
          </span>
        </p>
      </footer>
    </div>
  );
};

export default Index;
