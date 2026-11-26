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

export const futureProfessionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Šiuolaikinės arba ateities profesijos pavadinimas lietuvių kalba" },
    roleDescription: { type: Type.STRING, description: "Kuo ši profesija užsiima ir kaip joje pritaikoma ši pamokos tema (1-2 sakiniai)" },
    skillsNeeded: { type: Type.STRING, description: "Pagrindiniai įgūdžiai ir įrankiai, reikalingi šiai profesijai" },
  },
  required: ["title", "roleDescription", "skillsNeeded"],
};

export const teacherAnswerKeySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    consolidationAnswers: differentiatedTasksSchema,
    practicalSolutions: differentiatedTasksSchema,
    controlAnswers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Etaloniniai atsakymai į kontrolinius (refleksijos) klausimus pagal eilės numerį",
    },
  },
  required: ["consolidationAnswers", "practicalSolutions", "controlAnswers"],
};

export const lessonPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING },
    grade: { type: Type.STRING },
    duration: { type: Type.STRING, description: "Pamokos trukmė, pvz., 45 min. arba 90 min." },
    lessonType: { type: Type.STRING, description: "Pamokos tipas/formatas" },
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
    careerIntegration: { type: Type.STRING, description: "Įkvepiantis apibendrinimas, kaip ši tema siejasi su šiuolaikine darbo rinka ir ateities įgūdžiais" },
    modernApplications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 konkretūs šiuolaikiniai šios temos pritaikymai realiame gyvenime, versle ar visuomenėje (pvz., Lietuvoje ir pasaulyje)"
    },
    futureProfessions: {
      type: Type.ARRAY,
      items: futureProfessionSchema,
      description: "2-3 konkrečios šiuolaikinės arba ateities profesijos, susijusios su šia pamokos tema"
    },
    answerKey: teacherAnswerKeySchema,
  },
  required: [
    "topic",
    "grade",
    "duration",
    "lessonType",
    "introduction",
    "goal",
    "theoryContent",
    "consolidationTasks",
    "practicalTasks",
    "controlQuestions",
    "careerIntegration",
    "modernApplications",
    "futureProfessions",
    "answerKey"
  ],
};

export function buildLessonPrompt(params: GeneratorParams): string {
  const duration = params.duration || "45 min.";
  const lessonType = params.lessonType || "Standartinė (teorija + praktika)";

  let promptText = `
Tu esi ekspertas Lietuvos informatikos mokytojas ir švietimo konsultantas.

Tavo užduotis: Sukurti detalią ${duration} informatikos pamoką (metodinę medžiagą) remiantis Lietuvos Bendrąja Programa (BP).
Tema: ${params.topic}
Klasė: ${params.grade}
Trukmė: ${duration}
Pamokos formatas / tipas: ${lessonType}
Papildomas kontekstas: ${params.context || "Nėra"}

Šaltiniai ir metodika:
1. Pradinėms klasėms (1-4 kl.) remkis Raspberry Pi Curriculum Key Stage 2, Experience AI bei Bebras uždaviniais.
2. Vyresnėms klasėms remkis Key Stage 4, Ada Computer Science, SMP eMokykla (Informatika) bei VU eMokymai.
3. Taip pat naudok metodiką iš TeachAI (https://www.teachai.org/cs), Code.org (https://studio.code.org/catalog), The Achievery (https://www.theachievery.com/en) ir Raspberry Pi UK Curriculum (https://www.raspberrypi.org/curriculum/gb).
4. Pamokos struktūra ir tempas privalo atitikti pasirinktą trukmę (${duration}) bei formatą (${lessonType}). Jei pasirinktas formatas „Be kompiuterio (CS Unplugged)“, visos užduotys privalo būti atliekamos be kompiuterio (kortelės, judėjimas, popierius, loginės dėlionės). Jei „Integruota pamoka“, susiek su kitais mokomaisiais dalykais (pvz., matematika, gamtos mokslais, daile ar etika). Jei „Projektinis darbas“, akcentuok komandinį kūrimą ir prototipavimą.

Reikalavimai turiniui:
1. Teorinė medžiaga privalo būti ITIN IŠSAMI, gili ir akademiškai tvarkinga. Tai turi būti pilnavertis mokomojo konspekto tekstas, tinkamas dalijamajai medžiagai. Joje privalo būti:
   - Išsamūs, aiškūs sąvokų apibrėžimai ir jų paaiškinimas.
   - Gilūs paaiškinimai „kodėl tai veikia“, o ne tik „kaip tai veikia“.
   - Bent 3-4 konkretūs, skirtingo pobūdžio šiuolaikiniai pavyzdžiai iš realaus pasaulio (įskaitant šiuolaikines tendencijas: generatyvinį DI, atviruosius duomenis, kibernetinę higieną, tvarumą / žaliąjį skaitmeniškumą, kur tinka).
   - Gausūs kodo pavyzdžiai (jei tema programavimas) su komentarais kiekvienoje eilutėje (išskyrus „Be kompiuterio“ formatą, kur pateikiamas pseudokodas arba žingsniniai algoritmai).
   - Palyginimai, analogijos, padedantys suprasti sudėtingas koncepcijas.
   - Markdown formatavimas (antraštės, sąrašai, paryškinimai, kodo blokai) struktūrai užtikrinti.
   
2. Įtvirtinimas (Teorijos suvokimas):
   Pateik užduotis/klausimus 3 lygiais, kad mokytojas galėtų patikrinti, kaip mokiniai suprato teoriją.
   - 1 lygis (Pradedantysis): Bent 2 paprasti klausimai/užduotys.
   - 2 lygis (Vidutinis): Bent 2 vidutinio sunkumo klausimai/užduotys.
   - 3 lygis (Pažengęs): Bent 2 sudėtingesni, kritinį mąstymą skatinantys klausimai.

3. Praktinės užduotys (Savarankiškas darbas):
   Pateik diferencijuotas praktines užduotis 3 lygiais savarankiškam darbui (pritaikytas ${duration} trukmei ir „${lessonType}“ formatui).
   - 1 lygis (Pradedantysis): 1-2 užduotys (lengvesnės, su pagalba).
   - 2 lygis (Vidutinis): 1-2 užduotys (standartinės).
   - 3 lygis (Pažengęs): 1-2 užduotys (kūrybinės/sunkios, galima įtraukti klaidų paiešką ar DI įrankių kritinį įvertinimą).

4. Vertinimas:
   - VERTINIMO KRITERIJŲ LENTELĖS NERENGTI.
   - Mokytojas vertins stebėdamas, kaip mokiniai atlieka diferencijuotas užduotis.
   
5. Kontroliniai klausimai (Refleksija):
   - Pateik 3-5 konkrečius, esminius klausimus, kuriuos mokytojas gali užduoti pamokos pabaigoje ("Exit tickets"), kad įsitikintų, ar pasiektas pamokos tikslas.

6. Šiuolaikiniai pritaikymai ir ateities profesijos (Ugdymas karjerai):
   - careerIntegration: trumpai ir įkvepiančiai apibendrink, kaip ši tema susijusi su šiuolaikine darbo rinka ir ateities įgūdžiais.
   - modernApplications: pateik 2-3 konkrečius šiuolaikinius temos pritaikymus realiame pasaulyje ar Lietuvoje (pvz., medicinoje, transporte, žemės ūkyje, energetikoje, mene, kibernetinėje saugoje).
   - futureProfessions: pateik 2-3 konkrečias šiuolaikines ir ateities profesijas (pvz., DI etikos auditorius, kibernetinės gynybos analitikas, bioinformatikas, duomenų pasakotojas, išmaniųjų miestų / IoT architektas, UX prieinamumo specialistas ir pan.), nurodant pavadinimą, ką tas specialistas daro su šia tema ir kokių įgūdžių jam reikia.

7. Mokytojo atsakymų ir sprendimų raktas (answerKey):
   - consolidationAnswers: pateik tikslius atsakymus į KIEKVIENĄ įtvirtinimo klausimą (1, 2 ir 3 lygiuose, lygiai tokia pačia tvarka).
   - practicalSolutions: pateik konkrečius sprendimus, veikiančius kodo pavyzdžius arba vertinimo gaires KIEKVIENAI praktinei užduočiai (1, 2 ir 3 lygiuose, lygiai tokia pačia tvarka).
   - controlAnswers: pateik trumpus etaloninius atsakymus į kiekvieną kontrolinį klausimą.

8. Kalba: Lietuvių.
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
  "gemini-4-hydrogen",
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
