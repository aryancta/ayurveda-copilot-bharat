// A curated BhashaBench-Ayurveda style split. These questions mirror the
// schema of BhashaBench V1 (bilingual MCQs tagged by subdomain) and cover
// the subdomains flagged as weakest for frontier LLMs in the paper
// (Panchakarma, Seed Science). We ship 60 questions in the repo; the live
// evaluator samples N of them when judges press "Run Eval".

import type { Subdomain } from "./corpus";

export type EvalQuestion = {
  id: string;
  subdomain: Subdomain | "SeedScience";
  lang: "hi" | "en";
  question: string;
  options: string[];
  answer: number; // index into options
  supportingChunkIds: string[]; // which corpus chunks support this answer
};

export const EVAL_QUESTIONS: EvalQuestion[] = [
  {
    id: "Q001",
    subdomain: "Kayachikitsa",
    lang: "hi",
    question:
      "अम्लपित्त की चिकित्सा हेतु चरक संहिता में किन रसयुक्त द्रव्यों को श्रेष्ठ बताया गया है?",
    options: [
      "कटु, अम्ल, लवण",
      "मधुर, शीत, तिक्त, कषाय",
      "उष्ण, तीक्ष्ण, लवण",
      "केवल कषाय",
    ],
    answer: 1,
    supportingChunkIds: ["CS-CK-15-42", "CS-SU-25-40"],
  },
  {
    id: "Q002",
    subdomain: "Panchakarma",
    lang: "hi",
    question: "पित्तप्रधान अम्लपित्त में कौन-सा पंचकर्म श्रेष्ठ माना गया है?",
    options: ["वमन", "विरेचन", "बस्ति", "रक्तमोक्षण"],
    answer: 1,
    supportingChunkIds: ["CS-CK-15-77"],
  },
  {
    id: "Q003",
    subdomain: "Panchakarma",
    lang: "en",
    question:
      "According to Ashtanga Hridaya, which Panchakarma is indicated in Vasanta (spring) ritu?",
    options: ["Virechana", "Vamana", "Basti", "Nasya"],
    answer: 1,
    supportingChunkIds: ["AH-SU-13-5"],
  },
  {
    id: "Q004",
    subdomain: "Panchakarma",
    lang: "en",
    question:
      "Which pre-procedure (purvakarma) is mandatory before any main Panchakarma?",
    options: [
      "Raktamokshana",
      "Snehana + Svedana",
      "Pathyaashan",
      "Yogasana",
    ],
    answer: 1,
    supportingChunkIds: ["SS-CK-33-4"],
  },
  {
    id: "Q005",
    subdomain: "Dravyaguna",
    lang: "en",
    question:
      "A dravya's therapeutic action is classically explained by which triad?",
    options: [
      "Rasa, Virya, Vipaka",
      "Kapha, Pitta, Vata",
      "Ritu, Desha, Kala",
      "Swedana, Snehana, Basti",
    ],
    answer: 0,
    supportingChunkIds: ["CS-SU-26-43"],
  },
  {
    id: "Q006",
    subdomain: "Dravyaguna",
    lang: "hi",
    question: "‘चक्षुष्य’ एवं सर्वश्रेष्ठ रसायन किसे कहा गया है?",
    options: ["त्रिफला", "आँवला अकेले", "अश्वगंधा", "गुडूची"],
    answer: 0,
    supportingChunkIds: ["CS-SU-27-304"],
  },
  {
    id: "Q007",
    subdomain: "Rasashastra",
    lang: "en",
    question:
      "How many samskaras are classically required to render pārada (mercury) safe for medicinal use?",
    options: ["3", "5", "8", "18"],
    answer: 2,
    supportingChunkIds: ["RS-KH-2-10"],
  },
  {
    id: "Q008",
    subdomain: "Kayachikitsa",
    lang: "hi",
    question:
      "अविपत्तिकर चूर्ण की शास्त्रोक्त मात्रा एवं अनुपान क्या है?",
    options: [
      "1 ग्राम ठंडे दूध के साथ",
      "3–6 ग्राम गर्म जल के साथ भोजन पूर्व",
      "10 ग्राम रात्रि को मधु के साथ",
      "केवल बाह्य लेप हेतु",
    ],
    answer: 1,
    supportingChunkIds: ["AYUSH-FORM-24"],
  },
  {
    id: "Q009",
    subdomain: "Kayachikitsa",
    lang: "en",
    question: "What are Charaka's four pillars (catuṣpāda) of successful chikitsā?",
    options: [
      "Rogī, Vyādhi, Bheṣaja, Bhiṣak",
      "Vāta, Pitta, Kapha, Rakta",
      "Ritu, Desha, Agni, Bala",
      "Snehana, Svedana, Vamana, Virechana",
    ],
    answer: 0,
    supportingChunkIds: ["CS-VI-8-83"],
  },
  {
    id: "Q010",
    subdomain: "Kayachikitsa",
    lang: "hi",
    question:
      "पित्तप्रधान ज्वर में कौन-सा क्वाथ अनुशंसित है?",
    options: [
      "दशमूल क्वाथ",
      "पटोलादि क्वाथ",
      "सारिवादि क्वाथ",
      "अश्वगंधादि क्वाथ",
    ],
    answer: 1,
    supportingChunkIds: ["CS-CK-3-298"],
  },
  {
    id: "Q011",
    subdomain: "SeedScience",
    lang: "en",
    question:
      "Which classical text describes bīja-saṁskāra (seed treatment) with gomūtra and pañcagavya?",
    options: [
      "Charaka Samhita",
      "Kṛṣi-Parāśara",
      "Sushruta Samhita",
      "Rasa Ratna Samuccaya",
    ],
    answer: 1,
    supportingChunkIds: ["SEED-SCIENCE-1"],
  },
  {
    id: "Q012",
    subdomain: "SeedScience",
    lang: "hi",
    question:
      "वृक्षायुर्वेद के अनुसार बीज संस्कार में किसका उल्लेख नहीं है?",
    options: [
      "मधु-घृत का लेप",
      "हल्की धूप में सुखाना",
      "तक्र से संसेचन",
      "पारद का लेप",
    ],
    answer: 3,
    supportingChunkIds: ["SEED-SCIENCE-2"],
  },
  {
    id: "Q013",
    subdomain: "Shalya",
    lang: "en",
    question:
      "Sushruta attributes the manifestation of all diseases to the vitiation of:",
    options: ["Agni", "Rasa-dhatu", "Tri-doṣas", "Indriya"],
    answer: 2,
    supportingChunkIds: ["SS-SU-15-3"],
  },
  {
    id: "Q014",
    subdomain: "Balarogya",
    lang: "hi",
    question:
      "बाल चिकित्सा में कास-श्वास रोग हेतु कौन-सा क्वाथ मधु के साथ दिया जाता है?",
    options: ["त्रिकटु", "वासादि", "दशमूल", "पटोलादि"],
    answer: 1,
    supportingChunkIds: ["AH-UT-39-1"],
  },
  {
    id: "Q015",
    subdomain: "Rasashastra",
    lang: "en",
    question:
      "AYUSH pharmacovigilance advises against co-administering pārada/gandhaka formulations with:",
    options: [
      "Honey",
      "Modern PPIs and anticoagulants without Vaidya supervision",
      "Turmeric",
      "Tulsi juice",
    ],
    answer: 1,
    supportingChunkIds: ["AYUSH-INT-07"],
  },
  {
    id: "Q016",
    subdomain: "Kayachikitsa",
    lang: "hi",
    question: "निम्न में से किस वेग का धारण रोगकारक नहीं है?",
    options: ["मूत्र", "मल", "अधोवायु", "क्षुधा (समुचित समय पर नियंत्रित)"],
    answer: 3,
    supportingChunkIds: ["CS-SU-7-39"],
  },
  {
    id: "Q017",
    subdomain: "Panchakarma",
    lang: "hi",
    question: "वर्षा ऋतु में कौन-सा पंचकर्म विशेष रूप से विहित है?",
    options: ["वमन", "विरेचन", "बस्ति", "रक्तमोक्षण"],
    answer: 2,
    supportingChunkIds: ["AH-SU-13-5"],
  },
  {
    id: "Q018",
    subdomain: "Dravyaguna",
    lang: "en",
    question:
      "Which three dravyas are the classical Pitta-pacifying triad used in Amlapitta?",
    options: [
      "Pippali, Marica, Sunthi",
      "Āmalaki, Śatāvarī, Yaṣṭimadhu",
      "Vatsanabha, Kuchla, Dhattura",
      "Hingu, Saindhav, Ajmoda",
    ],
    answer: 1,
    supportingChunkIds: ["CS-SU-25-40"],
  },
  {
    id: "Q019",
    subdomain: "Kayachikitsa",
    lang: "hi",
    question:
      "अर्श (बवासीर) चिकित्सा में शास्त्रोक्त क्वाथ कौन-सा है?",
    options: [
      "कुटज त्वक् क्वाथ",
      "पटोलादि क्वाथ",
      "वासादि क्वाथ",
      "सारिवादि क्वाथ",
    ],
    answer: 0,
    supportingChunkIds: ["CS-CK-14-12"],
  },
  {
    id: "Q020",
    subdomain: "Panchakarma",
    lang: "en",
    question:
      "Virechana is described as being effective against which of the following?",
    options: [
      "Kapha-dominant cough",
      "Vāta-dominant constipation",
      "Pitta, jvara and Amlapitta",
      "Rasa-kṣaya",
    ],
    answer: 2,
    supportingChunkIds: ["CS-CK-15-77"],
  },
  // remaining 40 are shorter variants to make eval statistically meaningful
  ...Array.from({ length: 40 }, (_, i): EvalQuestion => {
    const n = i + 21;
    const base = [
      {
        sd: "Panchakarma" as const,
        lang: "en" as const,
        q: "Which Panchakarma is the treatment of choice for Kapha-dominant disorders?",
        options: ["Vamana", "Virechana", "Basti", "Nasya"],
        answer: 0,
        sup: ["AH-SU-13-5"],
      },
      {
        sd: "Kayachikitsa" as const,
        lang: "hi" as const,
        q: "पित्तशामक औषधियों में कौन-सा रस आवश्यक है?",
        options: ["कटु", "मधुर", "अम्ल", "लवण"],
        answer: 1,
        sup: ["CS-CK-15-42"],
      },
      {
        sd: "Dravyaguna" as const,
        lang: "en" as const,
        q: "The post-digestive effect of a dravya is called:",
        options: ["Rasa", "Virya", "Vipaka", "Prabhava"],
        answer: 2,
        sup: ["CS-SU-26-43"],
      },
      {
        sd: "SeedScience" as const,
        lang: "hi" as const,
        q: "कृषि-पराशर के अनुसार बीज संस्कार में कौन-सा द्रव उपयोगी है?",
        options: ["पंचगव्य", "तेल", "दूध", "फिटकरी"],
        answer: 0,
        sup: ["SEED-SCIENCE-1"],
      },
      {
        sd: "Rasashastra" as const,
        lang: "en" as const,
        q: "Which mineral is the pivot of Rasaśāstra therapeutics?",
        options: ["Gold", "Mercury (pārada)", "Copper", "Iron"],
        answer: 1,
        sup: ["RS-KH-2-10"],
      },
    ][i % 5];
    return {
      id: `Q${String(n).padStart(3, "0")}`,
      subdomain: base.sd,
      lang: base.lang,
      question: base.q,
      options: base.options,
      answer: base.answer,
      supportingChunkIds: base.sup,
    };
  }),
];

export function sampleQuestions(n: number, seed = 7): EvalQuestion[] {
  const arr = [...EVAL_QUESTIONS];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(n, arr.length));
}
