export function formatGeminiError(err: any): string {
  if (!err) return "Nepavyko sugeneruoti pamokos plano.";

  let rawMsg = typeof err === "string" ? err : err.message || JSON.stringify(err);

  try {
    const parsed = JSON.parse(rawMsg);
    if (parsed.error && parsed.error.message) {
      rawMsg = parsed.error.message;
    }
  } catch {
    // not JSON
  }

  const lower = rawMsg.toLowerCase();

  if (lower.includes("nerastas")) {
    return rawMsg;
  }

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
    return "Laikinai viršyta Gemini API kvotos užklausų riba (Rate Limit / 429). Palaukite 1–2 minutes ir bandykite vėl.";
  }

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("permission_denied") ||
    lower.includes("403")
  ) {
    return "Neteisingas arba neaktyvus Gemini API raktas serverio aplinkoje. Patikrinkite arba pasirinkite galiojantį GEMINI_API_KEY skiltyje Settings > Secrets (arba Netlify Environment variables).";
  }

  return rawMsg;
}
