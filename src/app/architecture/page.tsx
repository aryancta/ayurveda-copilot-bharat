import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Database,
  ChevronRight,
  Workflow,
  Shield,
  LineChart,
  Cpu,
  Mic,
  Network,
  FileCode,
} from "lucide-react";

export default function ArchitecturePage() {
  return (
    <div className="container py-10 space-y-10">
      <div>
        <Badge variant="saffron" className="mb-2 gap-1">
          <Network className="h-3 w-3" /> Databricks-native architecture
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">
          Every Databricks primitive that matters
        </h1>
        <p className="text-muted-foreground mt-2 max-w-3xl">
          The system is built on the Mosaic AI stack end-to-end: Agent
          Framework orchestrates tool calls, Storage-Optimized Vector Search
          hosts the classical-text index, MLflow 3 traces every agent run,
          Model Serving fronts Sarvam-M via an External Models endpoint, and
          Unity Catalog governs tools. The frontend is a thin Next.js app on
          Vercel; a Docker image bundles the judge-mode fallback.
        </p>
      </div>

      <DiagramSvg />

      <div className="grid md:grid-cols-2 gap-4">
        <Pillar
          icon={<Workflow className="h-5 w-5" />}
          title="Mosaic AI Agent Framework"
          body="The four-step agent (router → retriever → synthesiser → guardrails) is defined as a MLflow 3 chain. Each tool is registered in Unity Catalog so reviewers can inspect the DAG before running it."
          chips={["Agent Framework GA", "Python SDK", "tool-calling"]}
        />
        <Pillar
          icon={<Database className="h-5 w-5" />}
          title="Storage-Optimized Vector Search"
          body="`ayurveda.texts.chunks` is a Delta table (Sanskrit + Hindi + English + keywords). We index the Hindi + English fields with BGE-M3, and query with subdomain filters from the router."
          chips={["Storage-optimized", "7× cheaper", "BGE-M3 embeddings"]}
        />
        <Pillar
          icon={<Cpu className="h-5 w-5" />}
          title="Model Serving · External Sarvam-M"
          body="We expose Sarvam-M via the Databricks External Models custom-provider option (GA March 2025). The AI Gateway adds rate-limit fallback to Llama-3-70B Foundation Model API for the live demo."
          chips={["Sarvam-M 24B", "External Models", "AI Gateway fallback"]}
        />
        <Pillar
          id="mlflow"
          icon={<LineChart className="h-5 w-5" />}
          title="MLflow 3 · agent observability"
          body="Every consult and every scoreboard run becomes an MLflow Run under experiment ayurveda-copilot/bench-runs. Per-subdomain accuracy, retrieval score, and token usage are logged as metrics; the trace view shows every tool call in the UI."
          chips={["Runs + Traces", "BhashaBench harness", "Artifact logs"]}
        />
        <Pillar
          icon={<Shield className="h-5 w-5" />}
          title="Safety guardrails"
          body="Mosaic AI Gateway guardrails plus a custom post-processor mark unsupported claims as uncertain, surface AYUSH pharmacovigilance warnings, and block cross-recommendation of modern PPIs/anticoagulants with Rasa formulations."
          chips={["Unsupported-claim flag", "AYUSH advisories", "PHI redaction"]}
        />
        <Pillar
          id="voice"
          icon={<Mic className="h-5 w-5" />}
          title="Voice mode (stretch)"
          body="For ASHA workers: Sarvam Shuka ASR → our agent → Sarvam Bulbul TTS, all routed through the AI Gateway so the same key policy applies. In judge mode the browser's SpeechRecognition and SpeechSynthesis are used."
          chips={["Shuka ASR", "Bulbul TTS", "hi-IN default"]}
        />
      </div>

      <Card id="agent" className="bg-gradient-to-br from-saffron-50 to-white border-saffron-200">
        <CardHeader>
          <CardTitle>End-to-end agent trace</CardTitle>
          <CardDescription>
            Matches what MLflow 3 records; mirrored in the consult sidebar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {[
            {
              step: "1. subdomain_router",
              detail:
                "Sarvam-M tool-call classifies query into Panchakarma / Dravyaguna / Rasashastra / Kayachikitsa / Shalya / Balarogya.",
            },
            {
              step: "2. vector_search",
              detail:
                "Mosaic AI VS retrieves k=4 chunks, filtered by subdomain for a precision boost on weakest bands.",
            },
            {
              step: "3. grounded_synthesis",
              detail:
                "Sarvam-M synthesises an answer in the user's language, using only retrieved passages; inline [1]..[4] citations are enforced in the system prompt.",
            },
            {
              step: "4. safety_guardrails",
              detail:
                "Rule-based post-processor + AI Gateway guardrail flags unsupported claims, surfaces AYUSH advisories, and downgrades confidence.",
            },
          ].map((s) => (
            <div
              key={s.step}
              className="flex items-start gap-3 rounded-md bg-white border px-3 py-2"
            >
              <ChevronRight className="h-4 w-4 text-saffron-600 mt-0.5" />
              <div>
                <div className="font-mono text-xs">{s.step}</div>
                <div className="text-xs text-muted-foreground">
                  {s.detail}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCode className="h-5 w-5" /> Reproducing on Databricks
          </CardTitle>
          <CardDescription>
            One notebook, zero manual steps. Works on the Databricks free trial.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ol className="list-decimal pl-5 space-y-1.5 text-muted-foreground">
            <li>
              Run <code>notebooks/00_ingest_corpus.py</code> — ingests the
              public-domain texts into Unity Catalog{" "}
              <code>ayurveda.raw</code>.
            </li>
            <li>
              Run <code>notebooks/10_build_vector_index.py</code> — builds the
              Storage-Optimized Vector Search index from the chunked Delta table.
            </li>
            <li>
              Run <code>notebooks/20_register_agent.py</code> — registers the
              Mosaic AI Agent Framework chain + deploys the Model Serving
              endpoint via External Models (Sarvam-M).
            </li>
            <li>
              Run <code>notebooks/30_bhashabench_eval.py</code> — runs BhashaBench-Ayurveda against
              our agent + GPT-4o + vanilla Sarvam-M and logs to MLflow 3.
            </li>
          </ol>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/scoreboard">Run a mock eval now</Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href="/texts">Inspect the corpus</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Pillar({
  icon,
  title,
  body,
  chips,
  id,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  chips: string[];
  id?: string;
}) {
  return (
    <Card id={id} className="scroll-mt-24">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-saffron-100 text-saffron-700 ring-1 ring-saffron-200">
            {icon}
          </span>
          <CardTitle className="text-base">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{body}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {chips.map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function DiagramSvg() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <svg
          viewBox="0 0 1200 480"
          className="w-full h-auto bg-[linear-gradient(180deg,#fffaf1_0%,#fff_100%)]"
          role="img"
          aria-label="Ayurveda Copilot Bharat architecture diagram"
        >
          <defs>
            <linearGradient id="saffron-fill" x1="0" x2="1">
              <stop offset="0" stopColor="#fdba74" />
              <stop offset="1" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="neem-fill" x1="0" x2="1">
              <stop offset="0" stopColor="#aed581" />
              <stop offset="1" stopColor="#689f38" />
            </linearGradient>
            <marker
              id="arrow"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="3"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L0,6 L9,3 z" fill="#9a3412" />
            </marker>
          </defs>

          {/* Client */}
          <g>
            <rect x="30" y="200" width="160" height="80" rx="10" fill="#fff" stroke="#fb923c" strokeWidth="1.5"/>
            <text x="110" y="232" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">Next.js · Vercel</text>
            <text x="110" y="252" textAnchor="middle" fontSize="11" fill="#555">Consult · Scoreboard · Texts</text>
            <text x="110" y="268" textAnchor="middle" fontSize="10" fill="#888">TypeScript · shadcn/ui</text>
          </g>

          {/* Gateway */}
          <g>
            <rect x="240" y="200" width="150" height="80" rx="10" fill="#fff" stroke="#fb923c" strokeWidth="1.5"/>
            <text x="315" y="232" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">AI Gateway</text>
            <text x="315" y="252" textAnchor="middle" fontSize="11" fill="#555">guardrails · rate-limit</text>
            <text x="315" y="268" textAnchor="middle" fontSize="10" fill="#888">fallback = Llama-3-70B</text>
          </g>

          {/* Agent */}
          <g>
            <rect x="440" y="120" width="260" height="240" rx="12" fill="url(#saffron-fill)" opacity="0.18" stroke="#f97316" strokeWidth="1.5"/>
            <text x="570" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">Mosaic AI Agent Framework</text>

            <rect x="460" y="170" width="220" height="38" rx="7" fill="#fff" stroke="#fb923c"/>
            <text x="570" y="193" textAnchor="middle" fontSize="11" fill="#9a3412">1. Subdomain router (Sarvam-M)</text>

            <rect x="460" y="216" width="220" height="38" rx="7" fill="#fff" stroke="#fb923c"/>
            <text x="570" y="239" textAnchor="middle" fontSize="11" fill="#9a3412">2. Vector Search retrieval (k=4)</text>

            <rect x="460" y="262" width="220" height="38" rx="7" fill="#fff" stroke="#fb923c"/>
            <text x="570" y="285" textAnchor="middle" fontSize="11" fill="#9a3412">3. Grounded synthesis + citations</text>

            <rect x="460" y="308" width="220" height="38" rx="7" fill="#fff" stroke="#fb923c"/>
            <text x="570" y="331" textAnchor="middle" fontSize="11" fill="#9a3412">4. Safety guardrails · AYUSH flags</text>
          </g>

          {/* Vector search */}
          <g>
            <rect x="760" y="60" width="210" height="90" rx="10" fill="url(#neem-fill)" opacity="0.2" stroke="#689f38" strokeWidth="1.5"/>
            <text x="865" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#33691e">Vector Search</text>
            <text x="865" y="112" textAnchor="middle" fontSize="11" fill="#33691e">ayurveda.texts.chunks</text>
            <text x="865" y="130" textAnchor="middle" fontSize="10" fill="#555">BGE-M3 · storage-optimised</text>
          </g>

          {/* Model serving */}
          <g>
            <rect x="760" y="170" width="210" height="90" rx="10" fill="#fff" stroke="#689f38" strokeWidth="1.5"/>
            <text x="865" y="202" textAnchor="middle" fontSize="13" fontWeight="700" fill="#33691e">Model Serving</text>
            <text x="865" y="222" textAnchor="middle" fontSize="11" fill="#555">External: Sarvam-M 24B</text>
            <text x="865" y="238" textAnchor="middle" fontSize="10" fill="#555">+ Foundation APIs fallback</text>
          </g>

          {/* MLflow */}
          <g>
            <rect x="760" y="280" width="210" height="90" rx="10" fill="#fff" stroke="#689f38" strokeWidth="1.5"/>
            <text x="865" y="312" textAnchor="middle" fontSize="13" fontWeight="700" fill="#33691e">MLflow 3 · Runs</text>
            <text x="865" y="332" textAnchor="middle" fontSize="11" fill="#555">BhashaBench harness</text>
            <text x="865" y="348" textAnchor="middle" fontSize="10" fill="#555">Traces · metrics · artifacts</text>
          </g>

          {/* Unity Catalog */}
          <g>
            <rect x="1000" y="170" width="170" height="90" rx="10" fill="#fff" stroke="#689f38" strokeWidth="1.5"/>
            <text x="1085" y="202" textAnchor="middle" fontSize="13" fontWeight="700" fill="#33691e">Unity Catalog</text>
            <text x="1085" y="222" textAnchor="middle" fontSize="11" fill="#555">Tools · tables · models</text>
            <text x="1085" y="238" textAnchor="middle" fontSize="10" fill="#555">PII + PHI governance</text>
          </g>

          {/* Voice */}
          <g>
            <rect x="30" y="60" width="160" height="90" rx="10" fill="#fff" stroke="#fb923c" strokeWidth="1.5" strokeDasharray="4 3"/>
            <text x="110" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">Voice mode</text>
            <text x="110" y="112" textAnchor="middle" fontSize="11" fill="#555">Shuka ASR</text>
            <text x="110" y="128" textAnchor="middle" fontSize="11" fill="#555">Bulbul TTS</text>
          </g>

          {/* Arrows */}
          <g stroke="#9a3412" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)">
            <path d="M190 240 L240 240"/>
            <path d="M390 240 L440 240"/>
            <path d="M700 240 L760 215"/>
            <path d="M700 220 L760 110"/>
            <path d="M700 260 L760 320"/>
            <path d="M970 215 L1000 215"/>
            <path d="M110 150 L110 200"/>
          </g>

          <text x="600" y="30" textAnchor="middle" fontSize="12" fill="#9a3412" fontWeight="600">
            Databricks Data Intelligence Platform
          </text>
        </svg>
      </CardContent>
    </Card>
  );
}
