import { LessonPlan, GeneratorParams } from "../types";
import { formatGeminiError } from "./errorUtils";

export const generateLessonPlan = async (params: GeneratorParams): Promise<LessonPlan> => {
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
        lastError =
          "Google Gemini serveriai šiuo metu patiria laikiną didelę apkrovą (503 / High Demand). Pabandykite dar kartą po kelių akimirkų.";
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

  throw new Error(
    lastError ||
      "Nepavyko susisiekti su DI serveriu. Įsitikinkite, kad serverio arba Netlify Environment variables nustatytas GEMINI_API_KEY."
  );
};
