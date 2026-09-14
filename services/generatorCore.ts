import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratorParams, LessonPlan } from "../types";

export const differentiatedTasksSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    level1: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Pradedantysis lygis (1 lygis)" 
    },
    level2: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Vidutinis lygis (2 lygis)" 
    },
    level3: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Pažengęs lygis (3 lygis)" 
    },
  },
  required: ["level1", "level2", "level3"],
};

export const lessonPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING },
    grade: { type: Type.STRING },
    duration: { type: Type.STRING, description: "Usually 45 min" },
    introduction: { type: Type.STRING, description: "Įžanga (5-7 min), sudominimas" },
    goal: { type: Type.STRING, description: "Pamokos uždavinys/tikslas" },
    theoryContent: { type: Type.STRING, description: "Labai išsami teorinė medžiaga su pavyzdžiais ir paaiškinimais (konspektas)" },
    consolidationTasks: differentiatedTasksSchema,
    practicalTasks: differentiatedTasksSchema,
    controlQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-5 kontroliniai klausimai pamokos pabaigai arba greitam patikrinimui"
    },
    careerIntegration: { type: Type.STRING, description: "Kaip ši tema susijusi su realiomis profesijomis ir karjera" },
  },
  required: [
    "topic",
    "grade",
    "duration",
    "introduction",
    "goal",
    "theoryContent",
    "consolidationTasks",
    "practicalTasks",
    "controlQuestions",
    "careerIntegration"
  ],
};

export function buildLessonPrompt(params: GeneratorParams): string {
  let promptText = `
Tu esi ekspertas Lietuvos informatikos mokytojas ir švietimo konsultantas.

Tavo užduotis: Sukurti detalią 45 min. informatikos pamoką (metodinę medžiagą) remiantis Lietuvos Bendrąja Programa (BP).
Tema: ${params.topic}
Klasė: ${params.grade}
Papildomas kontekstas: ${params.context || "Nėra"}

Šaltiniai ir metodika:
1. Pradinėms klasėms (1-4 kl.) remkis Raspberry Pi Curriculum Key Stage 2, Experience AI bei Bebras uždaviniais.
2. Vyresnėms klasėms remkis Key Stage 4, Ada Computer Science, SMP eMokykla (Informatika) bei VU eMokymai.
3. Taip pat naudok metodiką iš TeachAI (https://www.teachai.org/cs).
4. Naudok užduotis ir metodiką iš Code.org (https://studio.code.org/catalog).
5. Naudok šaltinius iš The Achievery (https://www.theachievery.com/en).
6. Remkis Raspberry Pi UK Curriculum (https://www.raspberrypi.org/curriculum/gb).
7. Struktūra turi atitikti šiuolaikinės pamokos reikalavimus (įžanga, tikslas, teorija, įtvirtinimas, praktika, refleksija).

Reikalavimai turiniui:
1. Teorinė medžiaga privalo būti ITIN IŠSAMI, gili ir akademiškai tvarkinga. Tai turi būti pilnavertis mokomojo konspekto tekstas, tinkamas dalijamajai medžiagai. Joje privalo būti:
   - Išsamūs, aiškūs sąvokų apibrėžimai ir jų etimologija (jei aktualu).
   - Gilūs paaiškinimai „kodėl tai veikia“, o ne tik „kaip tai veikia“.
   - Bent 3-4 konkretūs, skirtingo pobūdžio pavyzdžiai iš realaus pasaulio ar kasdienybės.
   - Gausūs kodo pavyzdžiai (jei tema programavimas) su komentarais kiekvienoje eilutėje.
   - Palyginimai, analogijos (pvz., kintamasis kaip dėžutė), padedantys suprasti sudėtingas koncepcijas.
   - Markdown formatavimas (antraštės, sąrašai, paryškinimai, kodo blokai) struktūrai užtikrinti.
   
2. Įtvirtinimas (Teorijos suvokimas):
   Pateik užduotis/klausimus 3 lygiais, kad mokytojas galėtų patikrinti, kaip mokiniai suprato teoriją.
   - 1 lygis (Pradedantysis): Bent 2 paprasti klausimai/užduotys.
   - 2 lygis (Vidutinis): Bent 2 vidutinio sunkumo klausimai/užduotys.
   - 3 lygis (Pažengęs): Bent 2 sudėtingesni, mąstymą skatinantys klausimai.

3. Praktinės užduotys (Savarankiškas darbas):
   Pateik diferencijuotas praktines užduotis 3 lygiais savarankiškam darbui (praktikai ir išmokimo stebėjimui).
   - 1 lygis (Pradedantysis): 1-2 užduotys (lengvesnės, su pagalba).
   - 2 lygis (Vidutinis): 1-2 užduotys (standartinės).
   - 3 lygis (Pažengęs): 1-2 užduotys (kūrybinės/sunkios).

4. Vertinimas:
   - VERTINIMO KRITERIJŲ LENTELĖS NERENGTI.
   - Mokytojas vertins stebėdamas, kaip mokiniai atlieka diferencijuotas užduotis.
   
5. Kontroliniai klausimai (Refleksija):
   - Pateik 3-5 konkrečius, esminius klausimus, kuriuos mokytojas gali užduoti pamokos pabaigoje ("Exit tickets"), kad įsitikintų, ar pasiektas pamokos tikslas.

6. Ugdymas karjerai:
   - Trumpai, bet įkvepiančiai aprašyk, kaip ši konkreti tema siejasi su realiomis profesijomis (ne tik programuotojo), darbo rinka ar ateities įgūdžiais.

7. Kalba: Lietuvių.
`;

  if (params.additionalLinks && params.additionalLinks.length > 0) {
    promptText += `\n\nTaip pat atsižvelk į šias mokytojo pateiktas nuorodas kaip į papildomą kontekstą:\n${params.additionalLinks.join('\n')}`;
  }

  if (params.uploadedFiles && params.uploadedFiles.length > 0) {
    promptText += `\n\nTaip pat išanalizuok pateiktus PDF failus ir naudok jų turinį pamokos kūrimui.`;
  }

  return promptText;
}

export function formatGeminiError(err: any): string {
  if (!err) return "Nepavyko sugeneruoti pamokos plano.";

  let rawMsg = typeof err === "string" ? err : err.message || JSON.stringify(err);

  // Parse nested JSON if the error came as a serialized JSON string
  try {
    const parsed = JSON.parse(rawMsg);
    if (parsed.error && parsed.error.message) {
      rawMsg = parsed.error.message;
    }
  } catch {
    // not JSON
  }

  const lower = rawMsg.toLowerCase();

  if (
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("high demand") ||
    lower.includes("overloaded")
  ) {
    return "Google Gemini serveriai šiuo metu patiria laikiną didelę apkrovą (High Demand / 503). Sistema bandė kelis modelius, tačiau jie laikinai užimti. Prašome paspausti mygtuką ir pabandyti dar kartą po 10–15 sekundžių.";
  }

  if (
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return "Laikinai viršyta nemokamos Gemini API kvotos užklausų riba (Rate Limit / 429). Palaukite 1–2 minutes ir bandykite vėl.";
  }

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("api raktas")
  ) {
    return "Neteisingas arba neaktyvus Gemini API raktas. Patikrinkite Netlify Environment Variables nustatymus.";
  }

  return rawMsg;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientError(err: any): boolean {
  const str = (typeof err === "string" ? err : err?.message || JSON.stringify(err)).toLowerCase();
  return (
    str.includes("503") ||
    str.includes("unavailable") ||
    str.includes("high demand") ||
    str.includes("overloaded") ||
    str.includes("429") ||
    str.includes("resource_exhausted") ||
    str.includes("rate limit")
  );
}

const CANDIDATE_MODELS = [
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

export async function executeLessonPlanGeneration(
  params: GeneratorParams,
  apiKey: string
): Promise<LessonPlan> {
  if (!apiKey) {
    throw new Error("API raktas nerastas. Nustatykite GEMINI_API_KEY aplinkos kintamąjį.");
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const promptText = buildLessonPrompt(params);
  const parts: any[] = [{ text: promptText }];

  if (params.uploadedFiles && Array.isArray(params.uploadedFiles)) {
    params.uploadedFiles.forEach((file) => {
      if (file.mimeType && file.data) {
        parts.push({
          inlineData: {
            mimeType: file.mimeType,
            data: file.data,
          },
        });
      }
    });
  }

  let lastError: any = null;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema: lessonPlanSchema,
            temperature: 0.7,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error("Gautas tuščias atsakymas iš DI modelio.");
        }

        const plan: LessonPlan = JSON.parse(text);

        plan.teacherResources = [];
        if (params.additionalLinks) {
          plan.teacherResources.push(
            ...params.additionalLinks.map((l: string) => ({
              name: l,
              type: "link" as const,
              url: l,
            }))
          );
        }
        if (params.uploadedFiles) {
          plan.teacherResources.push(
            ...params.uploadedFiles.map((f: { name: string }) => ({
              name: f.name,
              type: "file" as const,
            }))
          );
        }

        return plan;
      } catch (err: any) {
        lastError = err;
        console.warn(`Modelis ${model} (bandymas ${attempt}) nepavyko:`, err?.message || err);

        if (attempt === 1 && isTransientError(err)) {
          // Trumpa pauzė prieš pakartojimą tam pačiam modeliui
          await sleep(1500);
          continue;
        }
        // Pereiname prie kito atsarginio modelio
        break;
      }
    }
  }

  throw new Error(formatGeminiError(lastError));
}
