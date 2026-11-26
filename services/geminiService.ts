import { LessonPlan, GeneratorParams } from "../types";
import { executeLessonPlanGeneration, formatGeminiError } from "./generatorCore";

export const getStoredApiKey = (): string => {
  try {
    return (
      localStorage.getItem("GEMINI_API_KEY") ||
      localStorage.getItem("custom_gemini_api_key") ||
      (import.meta as any).env?.VITE_GEMINI_API_KEY ||
      (import.meta as any).env?.GEMINI_API_KEY ||
      ""
    ).trim();
  } catch {
    return "";
  }
};

export const setStoredApiKey = (key: string): void => {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem("GEMINI_API_KEY", trimmed);
    } else {
      localStorage.removeItem("GEMINI_API_KEY");
      localStorage.removeItem("custom_gemini_api_key");
    }
  } catch (e) {
    console.error("Failed to store API key:", e);
  }
};

export const generateLessonPlan = async (params: GeneratorParams): Promise<LessonPlan> => {
  const customKey = getStoredApiKey();

  // If the user provided a custom key locally, execute directly on client first
  if (customKey) {
    try {
      return await executeLessonPlanGeneration(params, customKey);
    } catch (clientErr: any) {
      console.warn("Client-side generation with custom key failed:", clientErr);
      // If it's a definitive invalid key error, fail fast
      const formatted = formatGeminiError(clientErr?.message || clientErr);
      if (formatted.toLowerCase().includes("neteisingas") || formatted.toLowerCase().includes("invalid")) {
        throw new Error(formatted);
      }
    }
  }

  const endpoints = ["/api/generate-lesson", "/.netlify/functions/generate-lesson"];
  let lastError = "";

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });

      const contentType = response.headers.get("content-type") || "";

      // If it returned an HTML page (like index.html fallback), this endpoint is not active
      if (contentType.includes("text/html")) {
        continue;
      }

      if (response.ok && contentType.includes("application/json")) {
        const plan: LessonPlan = await response.json();
        return plan;
      }

      // If response has error JSON
      if (contentType.includes("application/json")) {
        const errData = await response.json();
        if (errData?.error) {
          lastError = formatGeminiError(errData.error);
          continue;
        }
      }

      if (response.status === 413) {
        throw new Error("Įkelti failai yra per dideli (viršija leistiną limitą).");
      }

      if (response.status === 503) {
        lastError = "Google Gemini serveriai šiuo metu patiria laikiną didelę apkrovą (503 / High Demand). Pabandykite dar kartą po kelių akimirkų.";
        continue;
      }

      lastError = `Serverio klaida (${response.status}): ${response.statusText}`;
    } catch (err: any) {
      if (err?.message && err.message.includes("per dideli")) {
        throw err;
      }
      lastError = formatGeminiError(err?.message || String(err));
    }
  }

  // If server endpoints failed, check client key once more as fallback
  if (customKey) {
    try {
      return await executeLessonPlanGeneration(params, customKey);
    } catch (fallbackErr: any) {
      throw new Error(formatGeminiError(fallbackErr?.message || fallbackErr));
    }
  }

  throw new Error(
    lastError ||
      "Nepavyko susisiekti su DI serveriu. Įsitikinkite, kad Netlify Environment variables nustatytas GEMINI_API_KEY (arba įveskite savo Gemini API raktą nustatymuose)."
  );
};

