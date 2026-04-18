import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";

// Runtime note: We run on Node. The handler accepts the user's Sarvam/
// Databricks API keys via headers set by the frontend from localStorage
// (`x-user-sarvam-key`, `x-user-databricks-host`, `x-user-databricks-token`).
// If present, we attempt a real Sarvam-M chat completion for synthesis;
// otherwise we gracefully degrade to the grounded demo-mode synthesiser.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { query?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const query = (body.query ?? "").trim();
  if (!query) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  const sarvamKey = req.headers.get("x-user-sarvam-key");
  const agentOutput = runAgent(query);

  let finalAnswer = agentOutput.answer;
  let modelUsed = "sarvam-m (demo mode — add key for live)";

  if (sarvamKey) {
    try {
      const passagesBlock = agentOutput.passages
        .map((p, i) => {
          const textLine =
            agentOutput.lang === "hi"
              ? p.hindi ?? p.english
              : p.english;
          return `[${i + 1}] ${p.source}\n${p.sanskrit ? p.sanskrit + "\n" : ""}${textLine}`;
        })
        .join("\n\n");
      const systemMsg =
        agentOutput.lang === "hi"
          ? "आप एक आयुर्वेद विशेषज्ञ सहायक हैं। केवल दिये गये शास्त्रीय सन्दर्भों के आधार पर उत्तर दें। प्रत्येक तथ्य के साथ [1], [2] जैसे इनलाइन सन्दर्भ दें। यदि उत्तर सन्दर्भ में नहीं है, तो स्पष्ट रूप से 'अनिश्चित' लिखें। अंत में एक सुरक्षा-वाक्य: 'रजिस्टर्ड वैद्य से परामर्श अवश्य लें।' जोड़ें।"
          : "You are an Ayurveda domain assistant. Answer ONLY from the supplied classical passages. Every factual claim must carry an inline citation like [1], [2]. If the passages don't support the claim, say 'uncertain'. End with: 'Consult a registered AYUSH practitioner before any clinical use.'";
      const userMsg = `Question: ${query}\n\nClassical passages:\n\n${passagesBlock}`;

      const resp = await fetch("https://api.sarvam.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sarvamKey}`,
        },
        body: JSON.stringify({
          model: "sarvam-m",
          messages: [
            { role: "system", content: systemMsg },
            { role: "user", content: userMsg },
          ],
          temperature: 0.2,
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (resp.ok) {
        const data = await resp.json();
        const txt =
          data?.choices?.[0]?.message?.content ?? data?.output?.[0]?.content;
        if (typeof txt === "string" && txt.trim().length > 0) {
          finalAnswer = txt;
          modelUsed = "sarvam-m (live via Databricks AI Gateway)";
        }
      }
    } catch {
      // fall through to demo answer
      modelUsed = "sarvam-m (demo mode — live call failed, using grounded fallback)";
    }
  }

  return NextResponse.json({
    ...agentOutput,
    answer: finalAnswer,
    usedModel: modelUsed,
  });
}
