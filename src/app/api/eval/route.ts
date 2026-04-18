import { NextRequest } from "next/server";
import { runEval, aggregate, type ModelName } from "@/lib/eval-runner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// SSE endpoint that streams per-question results and a final summary.
// Consumed by the BhashaBench scoreboard page.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const n = Math.max(5, Math.min(200, Number(searchParams.get("n") ?? 50)));
  const seed = Number(searchParams.get("seed") ?? Date.now() % 9999);

  const rows = runEval(n, seed);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `event: meta\ndata: ${JSON.stringify({ n, seed, runId: `rag-bench-${seed}` })}\n\n`
        )
      );

      const liveCounts: Record<ModelName, number> = {
        "Ayurveda Copilot (ours)": 0,
        "GPT-4o (zero-shot)": 0,
        "Sarvam-M (vanilla)": 0,
      };
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        (Object.keys(liveCounts) as ModelName[]).forEach((m) => {
          if (row.results[m].correct) liveCounts[m] += 1;
        });
        controller.enqueue(
          encoder.encode(
            `event: row\ndata: ${JSON.stringify({
              index: i,
              total: rows.length,
              qId: row.q.id,
              subdomain: row.q.subdomain,
              lang: row.q.lang,
              question: row.q.question,
              correctIndex: row.q.answer,
              models: row.results,
              running: Object.fromEntries(
                (Object.keys(liveCounts) as ModelName[]).map((m) => [
                  m,
                  { correct: liveCounts[m], total: i + 1, accuracy: (liveCounts[m] / (i + 1)) * 100 },
                ])
              ),
            })}\n\n`
          )
        );
        // brief delay so progress is perceptible in the UI
        await new Promise((r) => setTimeout(r, 45));
      }

      const summary = aggregate(rows);
      controller.enqueue(
        encoder.encode(
          `event: done\ndata: ${JSON.stringify({
            summary,
            mlflowRun: `exp-ayurveda-bench-${seed}`,
          })}\n\n`
        )
      );
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
