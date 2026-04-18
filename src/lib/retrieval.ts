// Lightweight BM25-ish retriever over the seed corpus. This is the
// "light mode" fallback mentioned in the README — in production the same
// interface is backed by Databricks Mosaic AI Vector Search (storage-
// optimized index over the Ayurveda Delta table). Keeping the interface
// identical means the judge demo and the Databricks deployment share code.

import { CORPUS, type Passage, type Subdomain } from "@/data/corpus";

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "of",
  "for",
  "in",
  "on",
  "to",
  "and",
  "or",
  "which",
  "what",
  "how",
  "मे",
  "में",
  "का",
  "के",
  "की",
  "है",
  "हैं",
  "तथा",
  "एवं",
  "कौन",
  "कौनसा",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[।.,;:!?()\[\]"'`—\-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export type ScoredPassage = Passage & { score: number };

// Classify user query into a subdomain using keyword heuristics. In the
// Databricks deployment this is replaced by a Sarvam-M function call
// orchestrated by Mosaic AI Agent Framework.
export function routeSubdomain(query: string): Subdomain | "SeedScience" {
  const q = query.toLowerCase();
  if (/(panchakarma|पंचकर्म|vamana|virechana|basti|वमन|विरेचन|बस्ति|snehana|svedana|ritu|ऋतु)/.test(q))
    return "Panchakarma";
  if (/(parada|पारद|mercury|rasashastra|रसशास्त्र|gandhaka|गन्धक|samskara)/.test(q))
    return "Rasashastra";
  if (/(seed|बीज|bija|krishi|vrikshayurveda|agriculture)/.test(q))
    return "SeedScience" as never;
  if (/(shalya|surgery|सुश्रुत|haemorr|arsha|अर्श)/.test(q)) return "Shalya";
  if (/(bala|बाल|child|pediatric|kasa|khansi|खाँसी)/.test(q)) return "Balarogya";
  if (/(rasa|virya|vipaka|dravya|द्रव्य|triphala|amalaki|shatavari|आँवला|शतावरी|herb|औषधि|medicine)/.test(q))
    return "Dravyaguna";
  return "Kayachikitsa";
}

export function retrieve(
  query: string,
  k = 4,
  subdomain?: Subdomain | "SeedScience"
): ScoredPassage[] {
  const qTokens = new Set(tokenize(query));
  const qLower = query.toLowerCase();

  const scored = CORPUS.map<ScoredPassage>((p) => {
    let score = 0;
    const haystack = [
      p.english,
      p.hindi ?? "",
      p.sanskrit ?? "",
      p.source,
      ...p.keywords,
    ]
      .join(" ")
      .toLowerCase();
    const hTokens = tokenize(haystack);
    const hSet = new Set(hTokens);
    // token overlap
    qTokens.forEach((t) => {
      if (hSet.has(t)) score += 1.6;
    });
    // keyword boost
    p.keywords.forEach((kw) => {
      if (qLower.includes(kw.toLowerCase())) score += 2.4;
    });
    // subdomain boost
    if (subdomain && (p.subdomain as string) === subdomain) score += 1.8;
    if (subdomain === "SeedScience" && p.keywords.includes("seed")) score += 2.5;
    return { ...p, score };
  })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, k);
}
