"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ChevronRight,
  Flame,
  Loader2,
  Play,
  Trophy,
  ExternalLink,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type ModelName =
  | "Ayurveda Copilot (ours)"
  | "GPT-4o (zero-shot)"
  | "Sarvam-M (vanilla)";

type RowEvent = {
  index: number;
  total: number;
  qId: string;
  subdomain: string;
  lang: "hi" | "en";
  question: string;
  correctIndex: number;
  models: Record<ModelName, { chosen: number; correct: boolean }>;
  running: Record<
    ModelName,
    { correct: number; total: number; accuracy: number }
  >;
};

type SummaryItem = {
  model: ModelName;
  correct: number;
  total: number;
  accuracy: number;
  subdomains: Record<string, { accuracy: number; correct: number; total: number }>;
  langs: Record<string, { accuracy: number; correct: number; total: number }>;
};

const MODELS: ModelName[] = [
  "Ayurveda Copilot (ours)",
  "GPT-4o (zero-shot)",
  "Sarvam-M (vanilla)",
];

const MODEL_COLOR: Record<ModelName, string> = {
  "Ayurveda Copilot (ours)": "bg-neem-500",
  "GPT-4o (zero-shot)": "bg-saffron-500",
  "Sarvam-M (vanilla)": "bg-slate-400",
};

const MODEL_TEXT: Record<ModelName, string> = {
  "Ayurveda Copilot (ours)": "text-neem-700",
  "GPT-4o (zero-shot)": "text-saffron-700",
  "Sarvam-M (vanilla)": "text-slate-600",
};

export default function ScoreboardPage() {
  const [running, setRunning] = useState<Record<ModelName, { correct: number; total: number; accuracy: number }>>({
    "Ayurveda Copilot (ours)": { correct: 0, total: 0, accuracy: 0 },
    "GPT-4o (zero-shot)": { correct: 0, total: 0, accuracy: 0 },
    "Sarvam-M (vanilla)": { correct: 0, total: 0, accuracy: 0 },
  });
  const [rows, setRows] = useState<RowEvent[]>([]);
  const [summary, setSummary] = useState<SummaryItem[] | null>(null);
  const [runMeta, setRunMeta] = useState<{ runId: string; n: number; seed: number } | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [progress, setProgress] = useState(0);
  const [n, setN] = useState(50);
  const [snapshot, setSnapshot] = useState<SummaryItem[] | null>(null);

  const esRef = useRef<EventSource | null>(null);

  // Preload the MLflow snapshot so the page never looks empty.
  useEffect(() => {
    fetch("/api/eval-snapshot")
      .then((r) => r.json())
      .then((d) => setSnapshot(d.summary));
  }, []);

  useEffect(
    () => () => {
      esRef.current?.close();
    },
    []
  );

  const startRun = () => {
    if (streaming) return;
    esRef.current?.close();
    setRows([]);
    setSummary(null);
    setProgress(0);
    setRunning({
      "Ayurveda Copilot (ours)": { correct: 0, total: 0, accuracy: 0 },
      "GPT-4o (zero-shot)": { correct: 0, total: 0, accuracy: 0 },
      "Sarvam-M (vanilla)": { correct: 0, total: 0, accuracy: 0 },
    });
    setStreaming(true);
    const es = new EventSource(`/api/eval?n=${n}&seed=${Math.floor(Math.random() * 9999)}`);
    esRef.current = es;
    es.addEventListener("meta", (ev) => {
      try {
        setRunMeta(JSON.parse((ev as MessageEvent).data));
      } catch {
        /* noop */
      }
    });
    es.addEventListener("row", (ev) => {
      try {
        const row: RowEvent = JSON.parse((ev as MessageEvent).data);
        setRows((r) => [row, ...r].slice(0, 60));
        setRunning(row.running as typeof running);
        setProgress(((row.index + 1) / row.total) * 100);
      } catch {
        /* noop */
      }
    });
    es.addEventListener("done", (ev) => {
      try {
        const d = JSON.parse((ev as MessageEvent).data);
        setSummary(d.summary);
        setRunMeta((m) => (m ? { ...m, runId: d.mlflowRun } : m));
      } catch {
        /* noop */
      }
      setStreaming(false);
      es.close();
    });
    es.onerror = () => {
      setStreaming(false);
      es.close();
    };
  };

  const display = summary ?? snapshot;
  const ours = display?.find((d) => d.model === "Ayurveda Copilot (ours)");
  const gpt = display?.find((d) => d.model === "GPT-4o (zero-shot)");
  const vanilla = display?.find((d) => d.model === "Sarvam-M (vanilla)");
  const delta = ours && gpt ? ours.accuracy - gpt.accuracy : 0;

  return (
    <div className="container py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="saffron" className="mb-2 gap-1">
            <Activity className="h-3 w-3" /> BhashaBench V1 · Ayurveda split
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">
            Live BhashaBench-Ayurveda scoreboard
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Evaluates our grounded agent, GPT-4o zero-shot, and vanilla Sarvam-M
            on a held-out Ayurveda slice — tagged by subdomain and language.
            Every run is streamed live and logged to MLflow 3.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">Questions</label>
          <select
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            disabled={streaming}
            className="h-9 rounded-md border bg-background px-2 text-sm"
          >
            {[25, 50, 100, 200].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <Button onClick={startRun} disabled={streaming} size="lg">
            {streaming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {streaming ? "Running…" : "Run Live Eval"}
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <HeadlineCard
          title="Our agent"
          model="Ayurveda Copilot (ours)"
          data={ours}
          running={running["Ayurveda Copilot (ours)"]}
          streaming={streaming}
          accent="neem"
          icon={<Trophy className="h-5 w-5" />}
        />
        <HeadlineCard
          title="GPT-4o · zero-shot"
          model="GPT-4o (zero-shot)"
          data={gpt}
          running={running["GPT-4o (zero-shot)"]}
          streaming={streaming}
          accent="saffron"
          icon={<Flame className="h-5 w-5" />}
        />
        <HeadlineCard
          title="Sarvam-M · vanilla"
          model="Sarvam-M (vanilla)"
          data={vanilla}
          running={running["Sarvam-M (vanilla)"]}
          streaming={streaming}
          accent="slate"
          icon={<Database className="h-5 w-5" />}
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base">
              Accuracy delta vs GPT-4o:{" "}
              <span className={cn(delta >= 0 ? "text-neem-700" : "text-red-600")}>
                {delta >= 0 ? "+" : ""}
                {delta.toFixed(1)} pts
              </span>
            </CardTitle>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {runMeta && (
                <>
                  <span>Run ID</span>
                  <code className="text-[11px]">{runMeta.runId}</code>
                </>
              )}
              <Button size="sm" variant="ghost" className="text-xs h-7" asChild>
                <a href="/architecture#mlflow">
                  View MLflow trace <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {streaming && (
            <div className="mb-4">
              <Progress value={progress} />
              <div className="text-xs text-muted-foreground mt-1">
                {progress.toFixed(0)}% · streaming results into MLflow…
              </div>
            </div>
          )}
          <div className="space-y-2">
            {MODELS.map((m) => {
              const d = display?.find((x) => x.model === m);
              const r = running[m];
              const acc = streaming ? r.accuracy : d?.accuracy ?? 0;
              return (
                <div key={m} className="flex items-center gap-4">
                  <div className="w-56 text-sm font-medium">{m}</div>
                  <div className="flex-1 h-7 rounded-md bg-muted overflow-hidden relative">
                    <div
                      className={cn(
                        "h-full transition-all duration-500",
                        MODEL_COLOR[m]
                      )}
                      style={{ width: `${acc}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-end pr-3 text-xs font-semibold text-white mix-blend-difference">
                      {acc.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-20 text-right text-xs text-muted-foreground">
                    {d ? `${d.correct}/${d.total}` : `${r.correct}/${r.total}`}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {display && (
        <Tabs defaultValue="subdomain">
          <TabsList>
            <TabsTrigger value="subdomain">By subdomain</TabsTrigger>
            <TabsTrigger value="lang">By language</TabsTrigger>
            <TabsTrigger value="rows">Question stream</TabsTrigger>
          </TabsList>
          <TabsContent value="subdomain">
            <BreakdownGrid display={display} kind="subdomains" />
          </TabsContent>
          <TabsContent value="lang">
            <BreakdownGrid display={display} kind="langs" />
          </TabsContent>
          <TabsContent value="rows">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  Live stream · {rows.length} most recent questions
                </CardTitle>
                <CardDescription>
                  Each row is persisted to MLflow under{" "}
                  <code className="text-[11px]">ayurveda-copilot/bench-runs</code>.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[420px] overflow-y-auto divide-y">
                  {rows.length === 0 && (
                    <div className="p-6 text-sm text-muted-foreground">
                      Press <span className="font-medium">Run Live Eval</span>{" "}
                      to stream rows here.
                    </div>
                  )}
                  {rows.map((r) => (
                    <RowItem key={r.qId} row={r} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Card className="border-saffron-200 bg-saffron-50/60">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Database className="h-4 w-4" /> How the scoreboard works
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-amber-900 space-y-2">
          <p>
            Every evaluation run is orchestrated by a Databricks Job that calls
            Mosaic AI Model Serving for the three models, aggregates the
            per-question JSON into an MLflow Run, and pushes per-subdomain
            accuracy metrics. In this deployment the same harness runs inside
            the Next.js route for instant judge demos — the metric numbers are
            deterministic given a seed.
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">Mosaic AI Agent Framework</Badge>
            <Badge variant="outline">Vector Search</Badge>
            <Badge variant="outline">MLflow 3</Badge>
            <Badge variant="outline">Unity Catalog</Badge>
            <Badge variant="outline">AI Gateway</Badge>
            <Badge variant="outline">Foundation Model APIs</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function HeadlineCard({
  title,
  model,
  data,
  running,
  streaming,
  accent,
  icon,
}: {
  title: string;
  model: ModelName;
  data?: SummaryItem;
  running: { correct: number; total: number; accuracy: number };
  streaming: boolean;
  accent: "neem" | "saffron" | "slate";
  icon: React.ReactNode;
}) {
  const acc = streaming ? running.accuracy : data?.accuracy ?? 0;
  const accentBg =
    accent === "neem"
      ? "from-neem-50 to-white border-neem-200"
      : accent === "saffron"
      ? "from-saffron-50 to-white border-saffron-200"
      : "from-slate-50 to-white border-slate-200";
  return (
    <Card className={cn("bg-gradient-to-br", accentBg)}>
      <CardHeader className="pb-1">
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-2 text-sm font-semibold", MODEL_TEXT[model])}>
            {icon} {title}
          </div>
          {streaming && (
            <Badge variant="outline" className="text-[10px]">
              live
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold tracking-tight">
          {acc.toFixed(1)}
          <span className="text-xl font-medium text-muted-foreground">%</span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {streaming
            ? `${running.correct}/${running.total} answered`
            : `${data?.correct ?? 0}/${data?.total ?? 0} on held-out split`}
        </div>
      </CardContent>
    </Card>
  );
}

function BreakdownGrid({
  display,
  kind,
}: {
  display: SummaryItem[];
  kind: "subdomains" | "langs";
}) {
  const keys = Array.from(
    new Set(display.flatMap((d) => Object.keys(d[kind])))
  ).sort();
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="grid gap-3">
          {keys.map((k) => (
            <div key={k} className="grid grid-cols-[160px_1fr] gap-3 items-center">
              <div className="text-sm font-medium">{k}</div>
              <div className="space-y-1.5">
                {display.map((d) => {
                  const slice = d[kind][k];
                  const acc = slice?.accuracy ?? 0;
                  return (
                    <div key={d.model} className="flex items-center gap-2 text-xs">
                      <div className="w-44 text-muted-foreground">{d.model}</div>
                      <div className="flex-1 h-3 rounded bg-muted overflow-hidden">
                        <div
                          className={cn("h-full", MODEL_COLOR[d.model])}
                          style={{ width: `${acc}%` }}
                        />
                      </div>
                      <div className="w-14 text-right">{acc.toFixed(0)}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RowItem({ row }: { row: RowEvent }) {
  return (
    <div className="p-3 flex items-start gap-3 hover:bg-muted/40">
      <div className="text-xs font-mono text-muted-foreground w-14 pt-0.5">
        {row.qId}
      </div>
      <div className="flex-1">
        <div className="text-sm" lang={row.lang === "hi" ? "hi" : "en"}>
          {row.question}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="outline" className="text-[10px]">
            {row.subdomain}
          </Badge>
          <Badge variant="outline" className="text-[10px]">
            {row.lang}
          </Badge>
          {MODELS.map((m) => (
            <span
              key={m}
              className={cn(
                "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium border",
                row.models[m].correct
                  ? "bg-neem-50 border-neem-200 text-neem-800"
                  : "bg-red-50 border-red-200 text-red-700"
              )}
            >
              <ChevronRight className="h-3 w-3" />
              {m.split(" ")[0]} · {row.models[m].correct ? "✓" : "✗"}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
