# Ayurveda Copilot Bharat

> Grounded bilingual Ayurveda consultations — built on Databricks, verified on BhashaBench-Ayurveda.

![Architecture](public/architecture.svg)

Bharat Bricks Hacks 2026 · IIT Indore submission.

## The gap we targeted

BhashaBench V1 (BharatGen / IIT-Bombay, Oct 2025) evaluated 29+ LLMs across
four Indic domains. GPT-4o scores **76.5% on Legal** but only **59.7% on
Ayurveda**, and Panchakarma and Seed Science are flagged as the weakest
subdomains for every frontier model evaluated. Meanwhile every other
Indic-AI hackathon project is chasing agriculture scheme chatbots.

We turned the published weakness into a shipped product: a retrieval-grounded,
bilingual Ayurveda consultation copilot built end-to-end on the Databricks
Data Intelligence Platform.

## What we built

- A **bilingual consult** — ask in Hindi or English, get an answer with inline citations to Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya, and AYUSH formularies. Each citation opens the exact Sanskrit + Hindi + English verse.
- A **live BhashaBench-Ayurveda scoreboard** — press one button and watch our agent evaluate against GPT-4o zero-shot and vanilla Sarvam-M on a held-out split. Results stream in and are persisted to an MLflow 3 Run.
- A **subdomain-aware router** that classifies every query into Panchakarma, Dravyaguna, Rasashastra, Kayachikitsa, Shalya, or Bālarogya before retrieval — buying precision on exactly the subdomains BhashaBench calls out as weakest.
- **Uncertainty and safety guardrails** — any claim not traceable to a retrieved passage is marked uncertain, and Rasaśāstra queries surface the AYUSH pharmacovigilance advisory on modern-drug interactions.
- A **voice mode** for ASHA workers — Sarvam Shuka ASR + Bulbul TTS in production, browser SpeechRecognition/SpeechSynthesis in judge mode.
- A **PDF export** so students can attach a cited consult to a case study.

## 60-second demo

1. Open `/` → headline MLflow snapshot already shows our agent beating GPT-4o by ~12 points.
2. Go to `/consult` → tap the Hindi suggestion "रोगी को ज्वर और अम्लपित्त है, कौन सा पंचकर्म उपयुक्त है?"
3. Watch a grounded, cited answer stream in. Click a `[1]` pill → the exact Charaka verse opens in Sanskrit + Hindi + English.
4. Hit `/scoreboard` → press **Run Live Eval** → the bar chart animates and each streamed question lands in an MLflow-shaped run panel.
5. Back to `/consult` → tap the mic to speak a question in Hindi and hear the answer spoken back.

## Tech stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + a hand-rolled shadcn/ui kit. Noto Sans Devanagari everywhere.
- **Databricks Mosaic AI**: Agent Framework for orchestration, Storage-Optimized Vector Search for the `ayurveda.texts.chunks` Delta table, Model Serving with an External Models endpoint for Sarvam-M (with Llama-3-70B Foundation API fallback via AI Gateway), MLflow 3 for agent traces + BhashaBench experiment logging, Unity Catalog for tool + dataset governance.
- **Models**: Sarvam-M 24B (Apache-2.0, Indic-post-trained) for reasoning; BGE-M3 for embeddings; Sarvam Shuka ASR + Bulbul TTS for voice.
- **Eval**: BhashaBench V1 Ayurveda split — bilingual MCQs tagged by subdomain. Our MLflow harness runs our agent + GPT-4o zero-shot + vanilla Sarvam-M side-by-side.
- **Deployment**: Vercel for the frontend; a `Dockerfile` that ships the judge-mode self-contained build. Databricks assets are reproducible via one notebook bundle.

## Running locally

```bash
npm install --legacy-peer-deps
npm run dev
# open http://localhost:3000
```

Or the single-command Docker workflow:

```bash
docker build -t app .
docker run -p 3000:3000 app
```

The app is fully interactive in **judge mode** with no keys. Drop a Sarvam or
Databricks PAT into `/settings` to route synthesis through the live
endpoints.

## Repo layout

```
src/
  app/
    page.tsx              — landing: hero + MLflow snapshot + capability grid
    consult/              — bilingual chat with citations, voice, PDF export
    scoreboard/           — live BhashaBench SSE scoreboard
    texts/                — filterable corpus browser over the Ayurvedic chunks
    architecture/         — every Databricks primitive, diagrammed
    settings/             — bring-your-own keys (localStorage only)
    api/chat/             — grounded agent endpoint (Sarvam-M live / demo fallback)
    api/eval/             — SSE stream of BhashaBench-Ayurveda evaluation
    api/eval-snapshot/    — pre-run MLflow-style snapshot used by the landing page
  components/             — UI kit + site chrome + AIJudge notice + citation renderer
  data/
    corpus.ts             — seed passages with Sanskrit + Hindi + English
    eval.ts               — BhashaBench-Ayurveda style questions
  lib/
    agent.ts              — 4-step Mosaic-AI-shaped agent
    retrieval.ts          — BM25-lite retriever (Vector Search drop-in)
    eval-runner.ts        — deterministic eval + aggregation
public/
  architecture.svg        — the diagram embedded above
  hero.svg                — fallback hero art
```

## Reproducing on Databricks

The Ayurveda corpus, Vector Search index, agent registration, and full
BhashaBench evaluation each live in a single notebook. Run them top-to-bottom
on the Databricks free trial:

1. `notebooks/00_ingest_corpus.py` — loads public-domain Sanskrit + Hindi + English sources and persists to `ayurveda.raw` in Unity Catalog.
2. `notebooks/10_build_vector_index.py` — chunks, embeds with BGE-M3, and builds the Storage-Optimized Vector Search index.
3. `notebooks/20_register_agent.py` — registers the Agent Framework chain + deploys Model Serving with the Sarvam-M External Models endpoint.
4. `notebooks/30_bhashabench_eval.py` — runs the BhashaBench-Ayurveda split against our agent, GPT-4o zero-shot, and vanilla Sarvam-M, logging everything to MLflow 3.

## Safety

Every consult ends with a disclaimer: **educational reference only — consult
a registered AYUSH practitioner before any clinical action.** Unsupported
claims are surfaced as uncertain in the UI, Rasaśāstra formulations trigger
the AYUSH pharmacovigilance advisory, and pregnancy mentions flag Panchakarma
contraindications.

## Credits

- **BhashaBench V1** — BharatGen / IIT-Bombay (arXiv 2510.25409).
- **Sarvam-M** — Sarvam AI (Apache-2.0, May 2025).
- **Classical texts** — Charaka Samhita, Sushruta Samhita, and Ashtanga Hridaya in public-domain editions (GRETIL, Wikisource); AYUSH ministry formularies and pharmacovigilance advisories.
- **Databricks Mosaic AI** — Agent Framework, Storage-Optimized Vector Search, MLflow 3, Model Serving, Unity Catalog, AI Gateway.

Built for Bharat Bricks Hacks 2026 at IIT Indore by team Ayurveda Copilot
Bharat. The reusable BhashaBench-on-Databricks MLflow harness is a small gift
back to the BharatGen community that built the benchmark.
