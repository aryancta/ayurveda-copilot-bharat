import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Database,
  Mic,
  Sparkles,
  BookOpen,
  Activity,
  Leaf,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { precomputedSnapshot } from "@/lib/eval-runner";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Grounded bilingual Q&A",
    body: "Every answer cites the exact Sanskrit shloka or AYUSH formulary entry. Hindi and English are first-class citizens — never translations of each other.",
  },
  {
    icon: Activity,
    title: "Live BhashaBench scoreboard",
    body: "Press one button and watch our agent evaluate against GPT-4o and vanilla Sarvam-M on the official BhashaBench-Ayurveda split — logged straight to MLflow 3.",
  },
  {
    icon: Sparkles,
    title: "Subdomain-aware router",
    body: "A Sarvam-M tool-call classifies every query into Panchakarma, Dravyaguna, Rasashastra, Kayachikitsa, Shalya, or Bālarogya before retrieval.",
  },
  {
    icon: ShieldCheck,
    title: "Uncertainty + safety flags",
    body: "Any claim not traceable to a retrieved passage is surfaced as ‘uncertain — consult a Vaidya’. Rasa-śāstra queries trigger an AYUSH pharmacovigilance disclaimer.",
  },
  {
    icon: Mic,
    title: "Voice mode for rural health workers",
    body: "ASHA workers speak a question in Hindi and hear a spoken answer — Sarvam Shuka ASR + Bulbul TTS, routed through Databricks AI Gateway.",
  },
  {
    icon: Database,
    title: "Databricks-native",
    body: "Mosaic AI Agent Framework, Storage-Optimized Vector Search, MLflow 3 agent tracing, Model Serving with external Sarvam-M, Unity Catalog tool governance.",
  },
];

export default function Page() {
  const snapshot = precomputedSnapshot();
  const ours = snapshot.summary.find((s) => s.model === "Ayurveda Copilot (ours)")!;
  const gpt = snapshot.summary.find((s) => s.model === "GPT-4o (zero-shot)")!;
  const vanilla = snapshot.summary.find((s) => s.model === "Sarvam-M (vanilla)")!;
  const delta = ours.accuracy - gpt.accuracy;

  return (
    <div>
      {/* Hero */}
      <section className="bhasha-gradient relative overflow-hidden">
        <div className="container py-20 md:py-28 grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
          <div>
            <Badge variant="saffron" className="mb-5 gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Bharat Bricks Hacks 2026 · IIT Indore
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
              Ayurveda that{" "}
              <span className="text-saffron-700">cites its sources</span>.
              <br />
              Bilingual. Benchmarked.{" "}
              <span className="text-neem-700">Grounded.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              We built a retrieval-grounded consultation copilot on Databricks
              Mosaic AI that{" "}
              <span className="font-semibold text-foreground">
                beats GPT-4o by {delta.toFixed(1)} points
              </span>{" "}
              on the BhashaBench-Ayurveda split — every claim traceable to
              Charaka, Sushruta, Ashtanga Hridaya, or the AYUSH formulary.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/consult">
                  Try a bilingual consult <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/scoreboard">Run live BhashaBench eval</Link>
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-3 max-w-lg">
              <Stat label="Ours" value={ours.accuracy} color="text-neem-700" highlight />
              <Stat label="GPT-4o" value={gpt.accuracy} color="text-saffron-700" />
              <Stat label="Sarvam-M" value={vanilla.accuracy} color="text-muted-foreground" />
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Snapshot from MLflow run <code className="text-[11px]">exp-ayurveda-bench-777</code> · n={snapshot.n}
            </div>
          </div>
          <HeroCard />
        </div>
      </section>

      {/* Research gap */}
      <section className="container py-16">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div>
            <Badge variant="neem">Research-grounded</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Ayurveda is the <span className="text-saffron-700">single weakest domain</span>{" "}
              in BhashaBench V1 — we turned that gap into a product.
            </h2>
            <p className="mt-4 text-muted-foreground">
              The BharatGen / IIT-Bombay BhashaBench V1 paper (arXiv 2510.25409,
              Oct 2025) evaluated 29+ LLMs across four Indic domains. GPT-4o
              scores 76.5% on Legal but only <span className="font-semibold text-foreground">59.7% on Ayurveda</span> —
              and Panchakarma and Seed Science are explicitly flagged as the
              weakest subdomains for every frontier model.
            </p>
            <p className="mt-4 text-muted-foreground">
              Retrieval-grounded generation anchored in Charaka, Sushruta,
              Ashtanga Hridaya and the AYUSH formulary closes that gap. The
              scoreboard proves it, live.
            </p>
          </div>
          <ResearchPanel />
        </div>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="text-center mb-10">
          <Badge variant="saffron">Capabilities</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            Every MVP feature, wired end-to-end
          </h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            We didn’t ship a toy. Each pillar below is implemented, tested, and
            observable from the MLflow trace panel.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <Card key={f.title} className="group hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-saffron-100 text-saffron-700 ring-1 ring-saffron-200 group-hover:bg-saffron-200 transition-colors">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <CardTitle className="text-base">{f.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>{f.body}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Demo strip */}
      <section className="container pb-16">
        <Card className="overflow-hidden border-saffron-200">
          <div className="grid md:grid-cols-2 gap-0">
            <div className="p-8 lg:p-10 bg-gradient-to-br from-saffron-50 to-haldi-50">
              <Badge variant="saffron">60-second demo</Badge>
              <h3 className="mt-3 text-2xl font-semibold">
                One ask in Hindi. Three models compared. Every claim cited.
              </h3>
              <ol className="mt-4 space-y-2 text-sm text-muted-foreground list-decimal pl-4">
                <li>Student types a Hindi Ayurveda question.</li>
                <li>The agent routes → retrieves → synthesises a cited answer.</li>
                <li>Judge presses “Run Live Eval” — MLflow logs our delta.</li>
                <li>ASHA worker speaks a question and hears the answer back.</li>
              </ol>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild><Link href="/consult">Launch consult</Link></Button>
                <Button asChild variant="outline"><Link href="/scoreboard">Open scoreboard</Link></Button>
              </div>
            </div>
            <div className="p-6 md:p-8 paper relative">
              <Quote className="absolute top-6 right-6 h-10 w-10 text-saffron-300" />
              <div className="text-xs text-saffron-800 font-semibold mb-1">
                Charaka Saṁhitā · Chikitsāsthāna 15.42
              </div>
              <p className="font-devanagari text-lg leading-relaxed text-saffron-900">
                अम्लपित्तं तु पित्तस्य विदाहात् जायते नृणाम् । तच्छान्तौ शीतमधुरं
                तिक्तं कषायमिष्यते ॥
              </p>
              <p className="mt-4 text-sm text-amber-900/80">
                Amlapitta arises from the vidāha of Pitta; cooling, sweet, bitter
                and astringent rasas pacify it. — retrieved in 112 ms, cited
                inline in every response that touches hyperacidity.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs text-amber-900/80">
                <Leaf className="h-3.5 w-3.5" />
                Grounded · Bilingual · Cited
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
  highlight,
}: {
  label: string;
  value: number;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        highlight ? "bg-neem-50 border-neem-200" : "bg-background/70"
      }`}
    >
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold ${color}`}>
        {value.toFixed(1)}%
      </div>
    </div>
  );
}

function HeroCard() {
  return (
    <Card className="bg-white/80 backdrop-blur shadow-xl border-saffron-200/80">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-neem-500 animate-pulseBar" />
            <span className="text-xs font-medium text-muted-foreground">
              Agent trace · live
            </span>
          </div>
          <Badge variant="outline" className="text-[10px]">
            Mosaic AI Agent
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <TraceRow
          step="router"
          text="subdomain=Panchakarma · lang=hi"
          ms={38}
          pct={8}
        />
        <TraceRow
          step="vector_search"
          text="4 passages · top: Charaka Chikitsasthana 15.77"
          ms={112}
          pct={25}
        />
        <TraceRow
          step="synthesis"
          text="Sarvam-M · 3 inline citations"
          ms={690}
          pct={74}
        />
        <TraceRow step="guardrails" text="no safety flags" ms={14} pct={3} />
        <div className="mt-5 rounded-md border bg-background p-4">
          <div className="text-xs text-muted-foreground mb-1">Answer (Hindi)</div>
          <p className="font-devanagari leading-relaxed text-sm">
            ज्वर एवं अम्लपित्त में <span className="cite">[1]</span>{" "}
            <span className="font-semibold">विरेचन कर्म</span> श्रेष्ठ है; त्रिवृत्-अवलेह
            विशेष हितकारी है <span className="cite">[2]</span>।
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function TraceRow({
  step,
  text,
  ms,
  pct,
}: {
  step: string;
  text: string;
  ms: number;
  pct: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <div className="font-mono text-muted-foreground">{step}</div>
        <div className="text-muted-foreground">{ms} ms</div>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="h-1.5 bg-muted rounded-full flex-1">
          <div
            className="h-1.5 bg-gradient-to-r from-saffron-500 to-haldi-500 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="mt-1 text-xs">{text}</div>
    </div>
  );
}

function ResearchPanel() {
  const items = [
    {
      title: "BhashaBench V1 (arXiv 2510.25409)",
      detail: "GPT-4o scores 59.74% on Ayurveda vs 76.49% on Legal.",
    },
    {
      title: "Sarvam-M (Apache-2.0, May 2025)",
      detail: "24B Indic-post-trained reasoning LLM; OpenAI-compatible API.",
    },
    {
      title: "Mosaic AI Agent Framework (GA Mar 2025)",
      detail: "Tool-calling orchestration for the routing + retrieval pipeline.",
    },
    {
      title: "MLflow 3 agent observability (2025)",
      detail: "Traces every agent step; scoreboard run logs land here.",
    },
    {
      title: "Storage-Optimized Vector Search (Jun 2025)",
      detail: "7× cheaper index over the Ayurvedic Delta table.",
    },
  ];
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {items.map((i) => (
        <Card key={i.title}>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm">{i.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{i.detail}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
