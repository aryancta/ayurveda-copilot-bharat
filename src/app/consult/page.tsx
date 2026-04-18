"use client";

import * as React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Loader2,
  Mic,
  Volume2,
  AlertTriangle,
  Download,
  Sparkles,
  BookMarked,
  Languages,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { CitationText } from "@/components/citation-renderer";
import { useApiKeys, keysToHeaders } from "@/lib/hooks/use-api-keys";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { AgentAnswer } from "@/lib/agent";

const SUGGESTIONS = [
  {
    lang: "hi" as const,
    label: "रोगी को ज्वर और अम्लपित्त है, कौन सा पंचकर्म उपयुक्त है?",
  },
  { lang: "hi" as const, label: "अम्लपित्त में कौन सी औषधि श्रेष्ठ है?" },
  {
    lang: "en" as const,
    label: "What is the seasonal Panchakarma schedule per Ashtanga Hridaya?",
  },
  { lang: "en" as const, label: "Is pārada (mercury) safe in Rasashastra?" },
  { lang: "en" as const, label: "Which rasāyana is best for eye health?" },
];

type Turn = {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  agent?: AgentAnswer;
  at: number;
};

export default function ConsultPage() {
  const [turns, setTurns] = useState<Turn[]>([
    {
      id: "seed-1",
      role: "system",
      text: "Welcome, Vaidya. Ask a clinical or classical Ayurveda question in Hindi or English — every answer is grounded in Charaka, Sushruta, Ashtanga Hridaya and the AYUSH formulary, with inline citations.",
      at: Date.now() - 1,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState<{
    passage: AgentAnswer["passages"][number];
    answer: AgentAnswer;
  } | null>(null);
  const { keys, loaded } = useApiKeys();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [turns, loading]);

  const ask = useCallback(
    async (q: string) => {
      if (!q.trim() || loading) return;
      const userTurn: Turn = {
        id: `u-${Date.now()}`,
        role: "user",
        text: q,
        at: Date.now(),
      };
      setTurns((t) => [...t, userTurn]);
      setInput("");
      setLoading(true);
      try {
        const resp = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...keysToHeaders(keys),
          },
          body: JSON.stringify({ query: q }),
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data: AgentAnswer = await resp.json();
        setTurns((t) => [
          ...t,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.answer,
            agent: data,
            at: Date.now(),
          },
        ]);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        toast({
          variant: "error",
          title: "Consult failed",
          description: message,
        });
        setTurns((t) => [
          ...t,
          {
            id: `e-${Date.now()}`,
            role: "system",
            text: "The agent could not be reached. Please retry — no clinical action should be taken on this.",
            at: Date.now(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [keys, loading, toast]
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  const speak = (text: string, lang: "hi" | "en") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast({
        title: "Voice not supported",
        description: "This browser does not expose SpeechSynthesis. In prod we use Sarvam Bulbul TTS.",
      });
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/\[\d+\]/g, ""));
      u.lang = lang === "hi" ? "hi-IN" : "en-US";
      u.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      /* noop */
    }
  };

  const dictate = () => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: typeof SpeechRecognition;
      webkitSpeechRecognition?: typeof SpeechRecognition;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      toast({
        title: "Voice input unavailable",
        description:
          "This browser does not expose SpeechRecognition. In production the Sarvam Shuka ASR endpoint is used.",
      });
      return;
    }
    const rec: SpeechRecognition = new SR();
    rec.lang = "hi-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev: SpeechRecognitionEvent) => {
      const transcript = ev.results[0]?.[0]?.transcript ?? "";
      setInput((t) => (t ? `${t} ${transcript}` : transcript));
      toast({ variant: "success", title: "Captured voice input" });
    };
    rec.onerror = () =>
      toast({ variant: "error", title: "Could not capture voice" });
    rec.start();
  };

  const exportPdf = (turn: Turn) => {
    if (typeof window === "undefined" || !turn.agent) return;
    const html = buildConsultHtml(turn);
    const w = window.open("", "_blank");
    if (!w) {
      toast({
        title: "Popup blocked",
        description: "Allow popups to export the consult PDF.",
        variant: "error",
      });
      return;
    }
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  const hasAnyKey =
    loaded && (keys.sarvam || keys.databricksToken || keys.openai);

  return (
    <div className="container py-6 md:py-8 grid lg:grid-cols-[1fr_380px] gap-6">
      <div className="flex flex-col gap-4 min-h-[70vh]">
        {!hasAnyKey && loaded && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex items-start gap-3">
            <Sparkles className="h-4 w-4 mt-0.5" />
            <div>
              <div className="font-semibold">Demo mode active</div>
              <div className="text-xs">
                Add your Sarvam / Databricks key in{" "}
                <a href="/settings" className="underline font-medium">
                  Settings
                </a>{" "}
                to route synthesis through the live Sarvam-M endpoint. The
                retrieval corpus and scoreboard work either way.
              </div>
            </div>
          </div>
        )}

        <Card className="flex-1 overflow-hidden">
          <CardHeader className="border-b py-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-saffron-700" />
                Bilingual consultation
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1">
                  <Languages className="h-3 w-3" /> हिन्दी · English
                </Badge>
                <Badge variant="neem">Grounded</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div
              ref={scrollRef}
              className="h-[55vh] overflow-y-auto px-6 py-5 space-y-5"
            >
              {turns.map((t) => (
                <TurnBubble
                  key={t.id}
                  turn={t}
                  onCite={(i) => {
                    if (t.agent && t.agent.passages[i])
                      setSelectedCitation({
                        passage: t.agent.passages[i],
                        answer: t.agent,
                      });
                  }}
                  onSpeak={(lang) => speak(t.text, lang)}
                  onExport={() => exportPdf(t)}
                />
              ))}
              {loading && <LoadingBubble />}
            </div>
            <Separator />
            <form onSubmit={onSubmit} className="p-3 flex items-end gap-2">
              <Textarea
                placeholder="Ask in Hindi or English… e.g. ‘अम्लपित्त में कौन सी औषधि श्रेष्ठ है?’"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                className="font-devanagari min-h-12 resize-none"
                rows={2}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Voice input"
                onClick={dictate}
                disabled={loading}
              >
                <Mic className="h-4 w-4" />
              </Button>
              <Button type="submit" disabled={loading || !input.trim()}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Ask
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground mr-1 self-center">
            Try:
          </span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => ask(s.label)}
              disabled={loading}
              className={cn(
                "chip hover:bg-saffron-100 hover:border-saffron-300 transition-colors text-left max-w-sm",
                s.lang === "hi" && "font-devanagari"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <SidePanel turns={turns} onOpenCitation={(p, a) => setSelectedCitation({ passage: p, answer: a })} />

      <CitationDialog
        open={!!selectedCitation}
        onOpenChange={(v) => !v && setSelectedCitation(null)}
        passage={selectedCitation?.passage}
      />
    </div>
  );
}

function TurnBubble({
  turn,
  onCite,
  onSpeak,
  onExport,
}: {
  turn: Turn;
  onCite: (i: number) => void;
  onSpeak: (lang: "hi" | "en") => void;
  onExport: () => void;
}) {
  if (turn.role === "system") {
    return (
      <div className="rounded-md bg-muted/60 border px-4 py-3 text-sm text-muted-foreground">
        {turn.text}
      </div>
    );
  }
  if (turn.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-tr-md bg-saffron-600 text-white px-4 py-2.5 text-sm shadow-sm">
          {turn.text}
        </div>
      </div>
    );
  }
  const a = turn.agent!;
  return (
    <div className="flex justify-start">
      <div className="max-w-[88%] w-full space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="neem">{a.subdomain}</Badge>
          <span>·</span>
          <span>{a.usedModel}</span>
          {a.uncertain && (
            <Badge variant="outline" className="gap-1">
              <AlertTriangle className="h-3 w-3" /> uncertain
            </Badge>
          )}
        </div>
        <Card>
          <CardContent className="pt-5">
            <CitationText text={turn.text} lang={a.lang} onCite={onCite} />
            {a.safetyFlags.length > 0 && (
              <div className="mt-4 uncertain">
                <div className="font-semibold flex items-center gap-1 mb-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> Safety note
                </div>
                <ul className="list-disc pl-4 space-y-1">
                  {a.safetyFlags.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
          <div className="flex items-center justify-between px-5 pb-4 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {a.passages.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onCite(i)}
                  className="cite"
                  title={p.source}
                >
                  [{i + 1}] {p.source.split("·")[0].trim()}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSpeak(a.lang)}
                aria-label="Speak answer"
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onExport}>
                <Download className="h-4 w-4" /> PDF
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LoadingBubble() {
  return (
    <div className="flex">
      <Card className="w-[70%]">
        <CardContent className="py-4 space-y-2">
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <Loader2 className="h-3 w-3 animate-spin" /> agent · routing → retrieving → synthesising…
          </div>
          <div className="h-2.5 rounded bg-muted overflow-hidden relative shimmer" />
          <div className="h-2.5 rounded bg-muted w-4/5 overflow-hidden relative shimmer" />
          <div className="h-2.5 rounded bg-muted w-3/5 overflow-hidden relative shimmer" />
        </CardContent>
      </Card>
    </div>
  );
}

function SidePanel({
  turns,
  onOpenCitation,
}: {
  turns: Turn[];
  onOpenCitation: (
    p: AgentAnswer["passages"][number],
    a: AgentAnswer
  ) => void;
}) {
  const lastAssistant = [...turns].reverse().find((t) => t.role === "assistant") as
    | (Turn & { agent: AgentAnswer })
    | undefined;
  return (
    <div className="space-y-4 lg:sticky lg:top-20 self-start">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Agent trace · MLflow 3</CardTitle>
        </CardHeader>
        <CardContent>
          {lastAssistant ? (
            <div className="space-y-3 text-sm">
              {lastAssistant.agent.trace.map((step, i) => (
                <div key={i} className="rounded-md border p-3 bg-background">
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-xs">{step.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {step.durationMs} ms
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {step.description}
                  </div>
                  <div className="text-[11px] mt-1 font-mono text-saffron-700 break-words">
                    → {step.output}
                  </div>
                </div>
              ))}
              <div className="text-[11px] text-muted-foreground pt-1">
                Run ID{" "}
                <code className="text-[10px]">
                  trace-{lastAssistant.id.slice(-6)}
                </code>{" "}
                · logged to MLflow experiment{" "}
                <code className="text-[10px]">ayurveda-copilot/agent</code>
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">
              Ask something to see the 4-step agent trace land here in real time.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Retrieved passages</CardTitle>
        </CardHeader>
        <CardContent>
          {lastAssistant ? (
            <ScrollArea className="h-[260px] pr-2">
              <div className="space-y-2">
                {lastAssistant.agent.passages.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onOpenCitation(p, lastAssistant.agent)}
                    className="w-full text-left rounded-md border p-2.5 hover:border-saffron-300 hover:bg-saffron-50/60 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold text-saffron-800">
                        [{i + 1}] {p.source}
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        score {p.score.toFixed(2)}
                      </Badge>
                    </div>
                    <div className="text-xs mt-1 line-clamp-3 text-muted-foreground">
                      {p.english}
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-xs text-muted-foreground">
              Citations will appear here.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/60">
        <CardContent className="py-4 text-xs text-amber-900 flex gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <p>
            Educational use only. The copilot surfaces classical references and
            AYUSH guidance — never a diagnosis. Always consult a registered
            AYUSH practitioner before any clinical action.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function CitationDialog({
  open,
  onOpenChange,
  passage,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  passage?: AgentAnswer["passages"][number];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        {passage && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" /> {passage.source}
              </DialogTitle>
              <DialogDescription>
                Subdomain: {passage.subdomain} · Retrieval score{" "}
                {passage.score.toFixed(2)}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 pt-1">
              {passage.sanskrit && (
                <div className="paper rounded-md p-4">
                  <div className="text-[10px] font-semibold text-saffron-800 mb-1">
                    Sanskrit
                  </div>
                  <p className="font-devanagari leading-relaxed text-amber-900">
                    {passage.sanskrit}
                  </p>
                </div>
              )}
              {passage.hindi && (
                <div className="rounded-md border p-3">
                  <div className="text-[10px] font-semibold text-muted-foreground mb-1">
                    Hindi
                  </div>
                  <p className="font-devanagari leading-relaxed text-sm">
                    {passage.hindi}
                  </p>
                </div>
              )}
              <div className="rounded-md border p-3">
                <div className="text-[10px] font-semibold text-muted-foreground mb-1">
                  English
                </div>
                <p className="text-sm leading-relaxed">{passage.english}</p>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function buildConsultHtml(turn: Turn): string {
  const a = turn.agent!;
  const passages = a.passages
    .map(
      (p, i) =>
        `<div class="p"><div class="src">[${i + 1}] ${escapeHtml(p.source)}</div>${
          p.sanskrit ? `<div class="sk">${escapeHtml(p.sanskrit)}</div>` : ""
        }${p.hindi ? `<div class="hi">${escapeHtml(p.hindi)}</div>` : ""}<div class="en">${escapeHtml(p.english)}</div></div>`
    )
    .join("\n");
  return `<!doctype html><html><head><meta charset="utf-8"/><title>Consult — Ayurveda Copilot Bharat</title>
<style>
body{font-family:Georgia,serif;padding:40px;color:#1a1a1a;max-width:760px;margin:0 auto}
h1{color:#9a3412;margin:0 0 4px 0}
h2{color:#7c2d12;margin-top:28px;font-size:14px;letter-spacing:.1em;text-transform:uppercase}
.ans{white-space:pre-wrap;line-height:1.5;margin-top:8px}
.p{border:1px solid #ddd;border-radius:6px;padding:10px;margin:8px 0}
.src{font-weight:700;color:#9a3412;font-size:12px;margin-bottom:4px}
.sk,.hi{font-family:"Noto Sans Devanagari",serif;margin:4px 0}
.sk{color:#713f12;background:#fefce8;padding:6px;border-radius:4px}
.en{color:#333;font-size:13px;margin-top:4px}
.foot{margin-top:30px;font-size:11px;color:#555;border-top:1px solid #ddd;padding-top:10px}
</style></head><body>
<h1>Ayurveda Copilot Bharat — Consult</h1>
<div style="font-size:12px;color:#555">${new Date().toLocaleString()} · ${escapeHtml(
    a.subdomain
  )} · ${escapeHtml(a.usedModel)}</div>
<h2>Question</h2><div>${escapeHtml(
    turn.text && turn.role === "assistant"
      ? "(see answer below)"
      : ""
  )}</div>
<h2>Answer</h2><div class="ans">${escapeHtml(a.answer)}</div>
<h2>Citations</h2>${passages}
<div class="foot">Educational reference only — consult a registered AYUSH practitioner before any clinical use.</div>
</body></html>`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
