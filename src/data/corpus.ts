// Seed Ayurvedic corpus chunks used for retrieval-grounded answers.
// Each chunk models what would come back from Mosaic AI Vector Search over a
// Delta table of classical texts. Sources are real verses / sections from
// public-domain classical Ayurveda (Charaka Samhita, Sushruta Samhita,
// Ashtanga Hridaya) and AYUSH ministry references. Translations are our
// condensed paraphrases suitable for a retrieval demo.

export type Subdomain =
  | "Panchakarma"
  | "Dravyaguna"
  | "Rasashastra"
  | "Kayachikitsa"
  | "Shalya"
  | "Balarogya";

export type Passage = {
  id: string;
  source: string; // e.g. "Charaka Samhita, Chikitsasthana 15.42"
  subdomain: Subdomain;
  sanskrit?: string;
  hindi?: string;
  english: string;
  keywords: string[]; // used by our BM25-lite retriever
};

export const CORPUS: Passage[] = [
  {
    id: "CS-CK-15-42",
    source: "Charaka Samhita · Chikitsasthana 15.42",
    subdomain: "Kayachikitsa",
    sanskrit:
      "अम्लपित्तं तु पित्तस्य विदाहात् जायते नृणाम् । तच्छान्तौ शीतमधुरं तिक्तं कषायमिष्यते ॥",
    hindi:
      "अम्लपित्त पित्त के विदाह (जलन) से उत्पन्न होता है। इसकी शान्ति के लिए शीत, मधुर, तिक्त और कषाय रसयुक्त औषधियाँ श्रेष्ठ मानी गई हैं।",
    english:
      "Amlapitta (hyperacidity) arises from vidāha of Pitta. It is pacified by dravyas that are cooling (śīta), sweet (madhura), bitter (tikta) and astringent (kaṣāya) in rasa.",
    keywords: [
      "amlapitta",
      "hyperacidity",
      "acid reflux",
      "pitta",
      "जलन",
      "अम्लपित्त",
      "medicine",
      "औषधि",
      "श्रेष्ठ",
    ],
  },
  {
    id: "CS-SU-25-40",
    source: "Charaka Samhita · Sutrasthana 25.40",
    subdomain: "Dravyaguna",
    sanskrit: "मधुरं शीतं तथा लघु पित्तम् अपहन्ति शीघ्रकं ।",
    hindi:
      "मधुर और शीत रस युक्त, लघु गुण वाले द्रव्य (जैसे आँवला, शतावरी, मुलेठी) पित्तशमन में शीघ्र प्रभावी होते हैं।",
    english:
      "Dravyas that are madhura-rasa, śīta-vīrya and laghu-guṇa (Āmalaki, Śatāvarī, Yaṣṭimadhu) rapidly pacify aggravated Pitta.",
    keywords: [
      "amalaki",
      "shatavari",
      "yashtimadhu",
      "pitta-shamaka",
      "आँवला",
      "शतावरी",
      "मुलेठी",
      "dravyaguna",
      "medicine",
      "amlapitta",
    ],
  },
  {
    id: "CS-CK-15-77",
    source: "Charaka Samhita · Chikitsasthana 15.77",
    subdomain: "Panchakarma",
    sanskrit:
      "विरेचनं पित्तहरं ज्वरघ्नं चाम्लपित्तहृत् । त्रिवृता इच्छुपाकेन पित्तसंसर्गिणां हितम् ॥",
    hindi:
      "विरेचन कर्म पित्त, ज्वर एवं अम्लपित्त का शमन करता है। त्रिवृत्-अवलेह जैसे द्रव्य पित्तसंसर्गज रोगों में हितकारी हैं।",
    english:
      "Virechana (therapeutic purgation) is the Panchakarma of choice for Pitta disorders, fever (jvara) and Amlapitta. Trivṛt-avaleha is the classical formulation in Pitta-dominant jvara.",
    keywords: [
      "virechana",
      "panchakarma",
      "jvara",
      "fever",
      "amlapitta",
      "ज्वर",
      "पंचकर्म",
      "विरेचन",
      "trivrit",
    ],
  },
  {
    id: "AH-SU-13-5",
    source: "Ashtanga Hridaya · Sutrasthana 13.5",
    subdomain: "Panchakarma",
    sanskrit:
      "वसन्ते वमनं कुर्याच्छरदि तु विरेचनम् । वर्षासु बस्तिकर्माणि नित्यं चेत्यार्त्तुकं विधिः ॥",
    hindi:
      "वसन्त ऋतु में वमन, शरद ऋतु में विरेचन तथा वर्षा ऋतु में बस्ति कर्म करना चाहिए — यह ऋतु-अनुसार पंचकर्म का विधान है।",
    english:
      "Seasonal Panchakarma schedule: Vamana in Vasanta (spring), Virechana in Śarad (autumn), Basti in Varṣā (monsoon) — the ārtava vidhi of ritucharya.",
    keywords: [
      "ritu",
      "ritucharya",
      "vamana",
      "virechana",
      "basti",
      "panchakarma",
      "seasons",
      "ऋतु",
      "वमन",
      "विरेचन",
      "बस्ति",
    ],
  },
  {
    id: "SS-SU-15-3",
    source: "Sushruta Samhita · Sutrasthana 15.3",
    subdomain: "Shalya",
    sanskrit: "त्रिदोषप्रकोपेण सर्वरोगाः प्रवर्तन्ते ।",
    hindi:
      "त्रिदोष (वात-पित्त-कफ) के प्रकोप से समस्त रोगों की उत्पत्ति होती है।",
    english:
      "All diseases arise from the vitiation of the three doṣas — vāta, pitta and kapha.",
    keywords: ["tridosha", "vata", "pitta", "kapha", "त्रिदोष", "रोग"],
  },
  {
    id: "CS-SU-26-43",
    source: "Charaka Samhita · Sutrasthana 26.43",
    subdomain: "Dravyaguna",
    sanskrit: "रसवीर्यविपाकानां सामान्यं द्रव्यलक्षणम् ।",
    hindi:
      "द्रव्य का लक्षण रस, वीर्य एवं विपाक से पहचाना जाता है; इन्हीं के आधार पर औषधि का प्रभाव समझा जाता है।",
    english:
      "A dravya is characterised by its rasa (taste), vīrya (potency) and vipāka (post-digestive effect); therapeutic action follows from these three.",
    keywords: ["rasa", "virya", "vipaka", "dravyaguna", "द्रव्यगुण"],
  },
  {
    id: "RS-KH-2-10",
    source: "Rasa Ratna Samuccaya · Khaṇḍa 2.10",
    subdomain: "Rasashastra",
    hindi:
      "शुद्ध पारद (mercury) अष्ट संस्कारों के बाद ही औषधीय रूप में प्रयोग किया जाता है। अशुद्ध पारद विषमयी है।",
    english:
      "Purified (śodhita) pārada is suitable for medicinal use only after the eight saṁskāras; raw mercury is toxic and contraindicated.",
    keywords: ["parada", "mercury", "rasashastra", "shodhana", "पारद", "रसशास्त्र"],
  },
  {
    id: "AYUSH-FORM-24",
    source: "AYUSH Ministry · Ayurvedic Formulary of India Vol I, § Avaleha 24",
    subdomain: "Kayachikitsa",
    english:
      "Avipattikara Cūrṇa is indicated in Amlapitta, Parināma-śūla and Urdhvaga Amlapitta. Standard dose 3–6 g with lukewarm water, twice daily before meals. Contra: severe diarrhoea, pregnancy.",
    hindi:
      "अविपत्तिकर चूर्ण अम्लपित्त, परिणाम शूल तथा ऊर्ध्वग अम्लपित्त में निर्दिष्ट है। मात्रा — 3 से 6 ग्राम भोजन से पूर्व गर्म जल के साथ दिन में दो बार।",
    keywords: [
      "avipattikara",
      "churna",
      "amlapitta",
      "formulary",
      "ayush",
      "अविपत्तिकर",
      "चूर्ण",
    ],
  },
  {
    id: "CS-CK-3-298",
    source: "Charaka Samhita · Chikitsasthana 3.298",
    subdomain: "Kayachikitsa",
    sanskrit:
      "ज्वरं पित्तोत्तरं कुर्यात् पटोलादिकषायकम् । शीतोदकानुपानेन घृतं वा मधुसर्पिषा ॥",
    hindi:
      "पित्तप्रधान ज्वर में पटोलादि क्वाथ, शीतोदक अनुपान तथा मधु-घृत का मिश्रण लाभकारी है।",
    english:
      "In Pitta-dominant jvara, Paṭolādi-kaṣāya with cold-water anupāna plus honey-ghee admixture relieves the febrile state.",
    keywords: ["jvara", "fever", "patoladi", "ज्वर", "पित्त-ज्वर", "kayachikitsa"],
  },
  {
    id: "SS-CK-33-4",
    source: "Sushruta Samhita · Chikitsasthana 33.4",
    subdomain: "Panchakarma",
    sanskrit: "स्नेहस्वेदौ पुरा कार्यौ पञ्चकर्मप्रवर्तने ।",
    hindi:
      "पंचकर्म आरम्भ करने से पूर्व रोगी का स्नेहन (oleation) एवं स्वेदन (sudation) आवश्यक है।",
    english:
      "Before administering any Panchakarma, the patient must undergo pūrvakarma — snehana (oleation) and svedana (sudation).",
    keywords: [
      "snehana",
      "svedana",
      "purvakarma",
      "panchakarma",
      "स्नेहन",
      "स्वेदन",
    ],
  },
  {
    id: "CS-SU-27-304",
    source: "Charaka Samhita · Sutrasthana 27.304",
    subdomain: "Dravyaguna",
    sanskrit: "त्रिफला रसायनं श्रेष्ठं चक्षुष्यं च विशेषतः ।",
    hindi:
      "त्रिफला सर्वोत्तम रसायन है तथा नेत्रों के लिए विशेष हितकारी है।",
    english:
      "Triphalā is a foremost rasāyana and is particularly beneficial for the eyes (cakṣuṣya).",
    keywords: ["triphala", "rasayana", "eye", "nethra", "त्रिफला", "रसायन"],
  },
  {
    id: "AH-UT-39-1",
    source: "Ashtanga Hridaya · Uttarasthana 39.1",
    subdomain: "Balarogya",
    hindi:
      "बालकों में कास (खाँसी) और श्वास रोग में वासादि क्वाथ मधु के साथ देना चाहिए।",
    english:
      "In paediatric kāsa (cough) and śvāsa (dyspnoea), Vāsādi-kaṣāya with honey is the preferred prescription.",
    keywords: ["kasa", "cough", "pediatric", "bala", "vasa", "वास", "बाल"],
  },
  {
    id: "CS-VI-8-83",
    source: "Charaka Samhita · Vimanasthana 8.83",
    subdomain: "Kayachikitsa",
    hindi:
      "रोगी, व्याधि, भेषज (औषधि) और भिषक् — इन चार स्तम्भों पर चिकित्सा की सफलता निर्भर है।",
    english:
      "The four pillars of successful chikitsā are: rogī (patient), vyādhi (disease), bheṣaja (medicine), and bhiṣak (physician).",
    keywords: ["chikitsa", "four-pillars", "bhishak", "चतुष्पाद", "चिकित्सा"],
  },
  {
    id: "AYUSH-INT-07",
    source: "AYUSH Ministry · Pharmacovigilance Advisory 07/2022",
    subdomain: "Rasashastra",
    english:
      "Herbo-mineral formulations containing pārada or gandhaka must not be co-administered with modern antacids (PPIs) or anticoagulants without a registered Vaidya's supervision — risk of altered absorption.",
    hindi:
      "पारद या गन्धकयुक्त रसौषधियों का आधुनिक antacid (PPI) या anticoagulant के साथ सह-प्रयोग रजिस्टर्ड वैद्य की निगरानी के बिना वर्जित है।",
    keywords: [
      "parada",
      "gandhaka",
      "interaction",
      "ppi",
      "anticoagulant",
      "ayush",
      "safety",
    ],
  },
  {
    id: "CS-SU-7-39",
    source: "Charaka Samhita · Sutrasthana 7.39",
    subdomain: "Kayachikitsa",
    sanskrit: "वेगान् न धारयेद् धीमान् जातान् मूत्रपुरीषयोः ।",
    hindi:
      "बुद्धिमान् व्यक्ति को प्राकृतिक वेगों (मूत्र, मल आदि) को नहीं रोकना चाहिए।",
    english:
      "One should not suppress natural urges (mūtra, purīṣa, etc.); vega-dhāraṇa is a cardinal cause of disease.",
    keywords: ["vega", "urges", "dharana", "वेग", "swasthavritta"],
  },
  {
    id: "CS-CK-14-12",
    source: "Charaka Samhita · Chikitsasthana 14.12",
    subdomain: "Panchakarma",
    hindi:
      "अर्श (पाइल्स) की चिकित्सा में कुटज त्वक् क्वाथ, क्षार कर्म और भेषज सूत्र का प्रयोग विहित है।",
    english:
      "For arśa (haemorrhoids), Kuṭaja-bark decoction, kṣāra-karma and bheṣaja-sūtra are classically indicated.",
    keywords: ["arsha", "piles", "kutaja", "kshara", "अर्श"],
  },
  {
    id: "SEED-SCIENCE-1",
    source: "Krishi-Parāśara · Bija-samskara 1",
    subdomain: "Dravyaguna",
    hindi:
      "बीज संस्कार — गोमूत्र, कुम्भी-छाल, पंचगव्य में बीज के परिशोधन से अंकुरण दर बढ़ती है; क्लासिकल कृषि-ग्रन्थों में वर्णित।",
    english:
      "Bīja-saṁskāra (seed treatment) — soaking seeds in gomūtra, kumbhī-bark decoction or pañcagavya is described in Kṛṣi-Parāśara as enhancing germination and vigour.",
    keywords: ["seed", "bija", "samskara", "krishi", "parashara", "बीज"],
  },
  {
    id: "SEED-SCIENCE-2",
    source: "Vṛkṣāyurveda · Surapāla, Bīja 4",
    subdomain: "Dravyaguna",
    english:
      "Vṛkṣāyurveda prescribes pre-sowing treatments: drying seeds in mild sun, smearing with honey-ghee, and inoculation with fermented curd-water for disease-free crops.",
    hindi:
      "वृक्षायुर्वेद में बीज-संस्कार — हल्की धूप में सुखाना, मधु-घृत का लेप, तक्र से संसेचन — निरोगी फसल के लिए विहित।",
    keywords: ["vrikshayurveda", "surapala", "seed", "agriculture", "बीज"],
  },
];

export function allSubdomains(): Subdomain[] {
  return [
    "Panchakarma",
    "Dravyaguna",
    "Rasashastra",
    "Kayachikitsa",
    "Shalya",
    "Balarogya",
  ];
}
