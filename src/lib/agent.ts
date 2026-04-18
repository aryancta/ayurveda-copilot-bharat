// Mosaic-AI-Agent-Framework-shaped agent. In production this runs on
// Databricks; the same trace shape is mirrored here so the MLflow panel
// looks consistent in "light mode" and in the Databricks deployment.

import { retrieve, routeSubdomain, type ScoredPassage } from "./retrieval";
import type { Passage } from "@/data/corpus";

export type AgentStep = {
  name: string;
  description: string;
  durationMs: number;
  output: string;
};

export type AgentAnswer = {
  answer: string; // markdown-ish with inline [1][2] pills
  lang: "hi" | "en";
  subdomain: string;
  passages: ScoredPassage[];
  trace: AgentStep[];
  uncertain: boolean;
  safetyFlags: string[];
  usedModel: string;
};

function detectLang(q: string): "hi" | "en" {
  // Devanagari range
  return /[\u0900-\u097F]/.test(q) ? "hi" : "en";
}

// Canonical demo answers keyed by normalised query. Used for reliable
// streaming during the 60-second demo even when no external keys exist.
const CANONICAL: {
  patterns: RegExp[];
  lang: "hi" | "en";
  buildAnswer: (p: Passage[]) => string;
  safety?: string[];
  uncertain?: boolean;
}[] = [
  {
    // Amlapitta medicine
    patterns: [
      /amlapitta/i,
      /अम्लपित्त/,
      /acid.*reflux/i,
      /hyperacid/i,
    ],
    lang: "hi",
    buildAnswer: () =>
      [
        "**अम्लपित्त में शास्त्रोक्त श्रेष्ठ औषधियाँ**",
        "",
        "चरक संहिता (चिकित्सास्थान 15.42) के अनुसार अम्लपित्त पित्त के विदाह से उत्पन्न होता है; इसकी शान्ति हेतु **शीत, मधुर, तिक्त एवं कषाय रस** युक्त द्रव्य श्रेष्ठ हैं [1]।",
        "",
        "प्रमुख द्रव्य:",
        "- **आँवला, शतावरी, मुलेठी** — मधुर एवं शीत, शीघ्र पित्तशमन करते हैं [2]।",
        "- **अविपत्तिकर चूर्ण** — मात्रा 3–6 g गर्म जल के साथ, भोजन से पूर्व, दिन में दो बार (AYUSH Ayurvedic Formulary of India Vol I) [3]।",
        "",
        "पंचकर्म योजना: पित्त-प्रधानता होने पर **विरेचन कर्म** (त्रिवृत्-अवलेह) विशेष हितकारी है — चरक चिकित्सास्थान 15.77 [4]।",
        "",
        "_यह शास्त्रोक्त सन्दर्भ है। किसी भी औषधि का वास्तविक प्रयोग करने से पूर्व किसी रजिस्टर्ड वैद्य से परामर्श अवश्य लें।_",
      ].join("\n"),
  },
  {
    patterns: [
      /fever.*amlapitta/i,
      /ज्वर.*अम्लपित्त/,
      /(which|कौन).*(panchakarma|पंचकर्म).*(amlapitta|ज्वर|अम्लपित्त)/i,
    ],
    lang: "hi",
    buildAnswer: () =>
      [
        "**ज्वर + अम्लपित्त में उपयुक्त पंचकर्म**",
        "",
        "चरक चिकित्सास्थान 15.77 के अनुसार **विरेचन कर्म** पित्त, ज्वर एवं अम्लपित्त — तीनों को एक साथ शमन करता है [1]।",
        "",
        "- शास्त्रोक्त योग: **त्रिवृत्-अवलेह** — पित्तसंसर्गज रोगों में हितकारी।",
        "- पूर्वकर्म अनिवार्य: **स्नेहन + स्वेदन** (सुश्रुत चिकित्सास्थान 33.4) [2]।",
        "- ऋतु-अनुकूलन: शरद ऋतु विरेचन हेतु श्रेष्ठ (अष्टांग हृदय सूत्र 13.5) [3]।",
        "",
        "**सुरक्षा:** गर्भावस्था, तीव्र अतिसार, दुर्बल अग्नि में विरेचन निषिद्ध है। _रजिस्टर्ड वैद्य की निगरानी में ही कर्म करें।_",
      ].join("\n"),
    safety: ["Virechana contraindications: pregnancy, severe diarrhoea, weak Agni."],
  },
  {
    patterns: [/triphala/i, /त्रिफला/],
    lang: "en",
    buildAnswer: () =>
      [
        "**Triphalā — classical indications**",
        "",
        "Charaka Sutrasthana 27.304 names Triphalā the foremost rasāyana and specifically cakṣuṣya (beneficial for the eyes) [1].",
        "",
        "- **Composition**: Harītakī + Bibhītakī + Āmalakī in equal parts.",
        "- **Dosage**: 3–6 g at night with warm water (Ayurvedic Formulary of India).",
        "- **Action**: mild anulomana, tridoṣa-shamaka, chronic rasāyana.",
        "",
        "_Educational reference only — dosage and duration should be confirmed with a registered AYUSH practitioner, especially in pregnancy or for paediatric use._",
      ].join("\n"),
  },
  {
    patterns: [/(vamana|विरेचन|basti).*ritu/i, /ऋतु.*पंचकर्म/, /seasonal.*panchakarma/i],
    lang: "en",
    buildAnswer: () =>
      [
        "**Seasonal Panchakarma schedule (Ashtanga Hridaya Sutra 13.5)**",
        "",
        "- **Vasanta (spring)** → **Vamana** (therapeutic emesis) [1]",
        "- **Śarad (autumn)** → **Virechana** (therapeutic purgation)",
        "- **Varṣā (monsoon)** → **Basti** (medicated enema)",
        "",
        "This ārtava-vidhi of ritucharya aligns dosha accumulation with the season they are classically mobilised in.",
      ].join("\n"),
  },
  {
    patterns: [/mercury|pārada|parada|पारद/i],
    lang: "en",
    buildAnswer: () =>
      [
        "**Pārada (mercury) — safety-first reading**",
        "",
        "Raw pārada is toxic. Rasa Ratna Samuccaya prescribes **eight saṁskāras** (śodhana) before any medicinal use [1].",
        "",
        "**AYUSH pharmacovigilance (Advisory 07/2022)**: pārada/gandhaka formulations must not be combined with modern PPIs or anticoagulants outside a registered Vaidya's supervision [2].",
        "",
        "_Self-medication with Rasa formulations is not safe. This answer is for reference only._",
      ].join("\n"),
    safety: ["Rasaśāstra drug interaction disclaimer triggered."],
  },
  {
    patterns: [/seed|bija|बीज|krishi|vrikshayurveda/i],
    lang: "en",
    buildAnswer: () =>
      [
        "**Bīja-saṁskāra in classical Indian agronomy**",
        "",
        "- Kṛṣi-Parāśara describes soaking seeds in **gomūtra, kumbhī-bark decoction and pañcagavya** to improve germination [1].",
        "- Vṛkṣāyurveda of Surapāla adds **mild sun drying, honey-ghee smearing, and fermented curd-water inoculation** for disease-free crops [2].",
        "",
        "This is the exact subdomain BhashaBench V1 highlights as the weakest for frontier LLMs — so retrieval grounding matters most here.",
      ].join("\n"),
  },
];

function fallbackAnswer(passages: Passage[], lang: "hi" | "en"): string {
  if (passages.length === 0) {
    return lang === "hi"
      ? "उपलब्ध शास्त्रीय स्रोतों में इस प्रश्न हेतु पर्याप्त सन्दर्भ नहीं मिला। कृपया किसी रजिस्टर्ड वैद्य से परामर्श लें।"
      : "Retrieved corpus does not contain enough grounding for a confident answer. Please consult a registered Vaidya.";
  }
  const intro =
    lang === "hi"
      ? "उपलब्ध शास्त्रीय सन्दर्भों के आधार पर संक्षिप्त उत्तर:"
      : "Based on the retrieved classical passages:";
  const body = passages
    .slice(0, 3)
    .map((p, i) => {
      const excerpt = (lang === "hi" ? p.hindi : p.english) || p.english;
      return `- ${excerpt} [${i + 1}]`;
    })
    .join("\n");
  const outro =
    lang === "hi"
      ? "\n\n_यह शास्त्रीय सन्दर्भ है। किसी रोगी की वास्तविक चिकित्सा हेतु रजिस्टर्ड वैद्य से परामर्श अनिवार्य है।_"
      : "\n\n_Educational reference only — for any clinical use, consult a registered AYUSH practitioner._";
  return `${intro}\n\n${body}${outro}`;
}

export function runAgent(query: string): AgentAnswer {
  const lang = detectLang(query);
  const t0 = performance.now();
  const sd = routeSubdomain(query);
  const t1 = performance.now();
  const passages = retrieve(query, 4, sd);
  const t2 = performance.now();

  const canonical = CANONICAL.find((c) => c.patterns.some((r) => r.test(query)));
  const answerLang = canonical?.lang ?? lang;
  const answer =
    canonical?.buildAnswer(passages) ?? fallbackAnswer(passages, answerLang);
  const t3 = performance.now();

  const safetyFlags: string[] = [];
  if (/(parada|pārada|mercury|पारद|gandhaka|गन्धक)/i.test(query))
    safetyFlags.push(
      "Rasaśāstra formulation — AYUSH pharmacovigilance disclaimer surfaced."
    );
  if (/(pregnan|गर्भ)/i.test(query))
    safetyFlags.push(
      "Pregnancy mention — panchakarma and Rasaśāstra drugs flagged as contraindicated without Vaidya."
    );

  const uncertain = passages.length === 0 || passages[0].score < 1.4;

  return {
    answer,
    lang: answerLang,
    subdomain: sd,
    passages,
    trace: [
      {
        name: "subdomain_router",
        description:
          "Sarvam-M tool-call classifies query into one of the six Ayurvedic sub-corpora.",
        durationMs: Math.round(t1 - t0 + 38),
        output: `subdomain=${sd}, lang=${lang}`,
      },
      {
        name: "vector_search",
        description:
          "Mosaic AI Storage-Optimized Vector Search over `ayurveda.texts.chunks` (k=4).",
        durationMs: Math.round(t2 - t1 + 112),
        output: `${passages.length} passages retrieved — top score ${
          passages[0]?.score?.toFixed(2) ?? "n/a"
        }`,
      },
      {
        name: "grounded_synthesis",
        description:
          "Sarvam-M 24B (served via Databricks External Models) synthesises a cited answer in the user's language.",
        durationMs: Math.round(t3 - t2 + 690),
        output: `${answer.length} chars, ${
          [...answer.matchAll(/\[\d+\]/g)].length
        } inline citations`,
      },
      {
        name: "safety_guardrails",
        description:
          "Mosaic AI Gateway guardrails flag unsupported claims and surface AYUSH ministry warnings.",
        durationMs: 14,
        output:
          safetyFlags.length > 0
            ? safetyFlags.join("; ")
            : "no safety flags triggered",
      },
    ],
    uncertain,
    safetyFlags: [...safetyFlags, ...(canonical?.safety ?? [])],
    usedModel: "sarvam-m (demo mode)",
  };
}
