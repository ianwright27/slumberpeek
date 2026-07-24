import { useEffect, useMemo, useRef, useState } from "react";
import { Starfield } from "./Starfield";

type Dream = {
  id: string;
  title: string;
  imageUrl: string;
  dreamText: string;
  timestamp: number;
};

const WEBHOOK_URL =
  "https://354e-197-237-66-111.ngrok-free.app/webhook-test/dream-visualizer";
const MAX_LEN = 1000;
const STORAGE_KEY = "slumberpeek.journal.v1";
const THEME_KEY = "slumberpeek.theme";

const LOADING_MESSAGES = [
  "Interpreting your dream...",
  "Painting the scene...",
  "Wandering through starlight...",
  "Almost there...",
];

// Web Speech API types
type SRConstructor = new () => any;
function getSpeechRecognition(): SRConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default function DreamVisualizer() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [stillWorking, setStillWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Dream | null>(null);
  const [journal, setJournal] = useState<Dream[]>([]);
  const recognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const baseTranscriptRef = useRef<string>("");

  const SR = useMemo(() => getSpeechRecognition(), []);
  const speechSupported = !!SR;

  // Hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setJournal(JSON.parse(raw));
    } catch {}
    const savedTheme = (localStorage.getItem(THEME_KEY) as "dark" | "light" | null) || "dark";
    setTheme(savedTheme);
  }, []);

  // Apply theme class to html
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Persist journal
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(journal));
    } catch {}
  }, [journal]);

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 320) + "px";
  }, [text]);

  // Rotating loading messages
  useEffect(() => {
    if (!loading) return;
    setLoadingIdx(0);
    setStillWorking(false);
    const rot = setInterval(() => setLoadingIdx((i) => (i + 1) % LOADING_MESSAGES.length), 2500);
    const stall = setTimeout(() => setStillWorking(true), 15000);
    return () => {
      clearInterval(rot);
      clearTimeout(stall);
    };
  }, [loading]);

  function startListening() {
    if (!SR) return;
    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = navigator.language || "en-US";
      baseTranscriptRef.current = text ? text.trimEnd() + " " : "";
      rec.onresult = (e: any) => {
        let interim = "";
        let finalText = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalText += t;
          else interim += t;
        }
        if (finalText) {
          baseTranscriptRef.current += finalText;
        }
        const combined = (baseTranscriptRef.current + interim).slice(0, MAX_LEN);
        setText(combined);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
      recognitionRef.current = rec;
      setListening(true);
    } catch {
      setListening(false);
    }
  }

  function stopListening() {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setListening(false);
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const dreamText = text.trim();
    if (!dreamText || loading) return;
    if (listening) stopListening();
    setError(null);
    setResult(null);
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dreamText }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Bad status ${res.status}`);
      const data = await res.json();
      if (!data?.imageUrl) throw new Error("Missing imageUrl");
      const dream: Dream = {
        id: crypto.randomUUID(),
        title: data.title || "Untitled dream",
        imageUrl: data.imageUrl,
        dreamText,
        timestamp: Date.now(),
      };
      setResult(dream);
      setJournal((j) => [dream, ...j]);
    } catch (err) {
      console.error(err);
      setError("Something drifted off — try describing your dream again.");
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }

  function reset() {
    setText("");
    setResult(null);
    setError(null);
    textareaRef.current?.focus();
  }

  function reopen(d: Dream) {
    setResult(d);
    setText(d.dreamText);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearJournal() {
    if (confirm("Clear your entire dream journal?")) setJournal([]);
  }

  const count = text.length;
  const canSubmit = text.trim().length > 0 && !loading;

  return (
    <div className="relative min-h-screen">
      <Starfield count={theme === "dark" ? 80 : 30} />

      {/* Header */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-7 pb-4 sm:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl glass glow">
            <MoonStarsIcon className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-display font-semibold sm:text-3xl">
              Dream Visualizer
            </h1>
            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              Turn last night's dream into a picture.
            </p>
          </div>
        </div>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="shrink-0 grid h-11 w-11 place-items-center rounded-full glass hover:glow transition-shadow"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
        {/* Input card */}
        <form
          onSubmit={handleSubmit}
          className="glass rounded-3xl p-5 sm:p-7 animate-fade-up"
        >
          <label htmlFor="dream" className="mb-3 block text-sm font-medium text-muted-foreground">
            Describe your dream
          </label>
          <div className="relative">
            <textarea
              id="dream"
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_LEN))}
              maxLength={MAX_LEN}
              rows={3}
              placeholder="Describe your dream... e.g. 'I was flying over a glowing forest, and the trees were made of glass.'"
              className="w-full resize-none rounded-2xl bg-background/40 border border-border p-4 pr-16 text-base leading-relaxed outline-none focus:ring-2 focus:ring-ring/60 placeholder:text-muted-foreground/70 min-h-[120px]"
            />
            {speechSupported ? (
              <button
                type="button"
                onClick={listening ? stopListening : startListening}
                aria-label={listening ? "Stop recording" : "Start voice input"}
                className={
                  "absolute right-3 bottom-3 grid h-11 w-11 place-items-center rounded-full transition-all " +
                  (listening
                    ? "bg-destructive text-white animate-pulse-ring"
                    : "bg-primary text-primary-foreground hover:opacity-90")
                }
              >
                <MicIcon className="h-5 w-5" />
              </button>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground">
              {!speechSupported && (
                <span className="mr-3 opacity-80">Voice input not supported in this browser.</span>
              )}
              <span className={count > MAX_LEN * 0.9 ? "text-accent" : ""}>
                {count}/{MAX_LEN}
              </span>
            </div>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Dreaming..." : "Visualize My Dream"}
            </button>
          </div>
        </form>

        {/* Loading */}
        {loading && (
          <div className="mt-8 glass rounded-3xl p-8 text-center animate-fade-up">
            <div className="mx-auto mb-5 flex items-end justify-center gap-2">
              <CloudIcon className="h-8 w-8 text-primary animate-float-cloud" style={{ animationDelay: "0s" }} />
              <CloudIcon className="h-10 w-10 text-accent animate-float-cloud" style={{ animationDelay: "0.6s" }} />
              <CloudIcon className="h-8 w-8 text-primary animate-float-cloud" style={{ animationDelay: "1.2s" }} />
            </div>
            <p className="font-display text-lg">{LOADING_MESSAGES[loadingIdx]}</p>
            {stillWorking && (
              <p className="mt-2 text-xs text-muted-foreground">
                Still working... good dreams take a moment.
              </p>
            )}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm animate-fade-up">
            {error}
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <section className="mt-10 animate-fade-up">
            <h2 className="mb-4 text-center font-display text-2xl sm:text-3xl">
              {result.title}
            </h2>
            <div className="mx-auto overflow-hidden rounded-3xl glass glow p-2">
              <img
                src={result.imageUrl}
                alt={result.title}
                className="w-full rounded-2xl object-cover"
              />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={reset}
                className="rounded-full border border-border bg-background/30 px-5 py-2.5 text-sm font-medium hover:bg-background/60"
              >
                Try another dream
              </button>
              <span className="rounded-full bg-secondary/60 px-5 py-2.5 text-sm text-secondary-foreground">
                ✨ Saved to your journal
              </span>
            </div>
          </section>
        )}

        {/* Journal */}
        <section className="mt-16">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl">Your Dream Journal</h2>
              <p className="text-xs text-muted-foreground">
                {journal.length === 0 ? "No dreams yet — your first one will appear here." : `${journal.length} dream${journal.length === 1 ? "" : "s"} remembered`}
              </p>
            </div>
            {journal.length > 0 && (
              <button
                onClick={clearJournal}
                className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear journal
              </button>
            )}
          </div>

          {journal.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {journal.map((d) => (
                <button
                  key={d.id}
                  onClick={() => reopen(d)}
                  className="group text-left glass rounded-2xl overflow-hidden hover:glow transition-all"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={d.imageUrl}
                      alt={d.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <div className="truncate text-sm font-medium">{d.title}</div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                      {new Date(d.timestamp).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

/* ------- Icons (inline SVG, use currentColor) ------- */

function MoonStarsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8Z" />
      <path d="M17 3v3M18.5 4.5h-3" />
    </svg>
  );
}
function MicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
function SunIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
function MoonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
function CloudIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style}>
      <path d="M7 18a5 5 0 0 1-1-9.9A6 6 0 0 1 17.7 9 4.5 4.5 0 0 1 17 18H7Z" opacity="0.85" />
    </svg>
  );
}
