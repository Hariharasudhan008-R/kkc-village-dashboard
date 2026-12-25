const ALLOWED_LANGS = new Set([
  "ta", "hi", "te", "ml", "kn", "bn", "mr", "gu", "pa", "or",
  "as", "ur", "sa", "kok", "mai", "ne", "ks", "sd", "doi", "mni", "brx", "sat"
]);

const MAX_ITEMS = 90;
const MAX_TEXT_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 3800;

function sanitizeText(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
}

// Expand known village route/bus shorthand before translating so all languages translate accurately
function preprocessForTranslation(text) {
  return text
    .replace(/\bKKC\b/gi, "Karuppukurichi")
    .replace(/\bAVK\b/gi, "Avudaiyarkovil")
    .replace(/\bATG\b/gi, "Aranthangi")
    .replace(/\bMMK\b/gi, "Manamelkudi")
    .replace(/\bBUS\s*N[O0]\b/gi, "Bus No")
    .replace(/\b9BUS\b/gi, "Bus")
    .replace(/\bGOV\b/gi, "Government")
    .replace(/->/g, " to ")
    .replace(/→/g, " to ");
}

function postprocessTranslation(text, targetLang) {
  if (!text) return text;
  if (targetLang === "ta") {
    return text
      .replace(/குளத்தின் மதிப்பு/g, "பூவலூர்")
      .replace(/\bPoovalur\b/gi, "பூவலூர்")
      .replace(/\bKaruppukurichi\b/gi, "கருப்புக்குறிச்சி")
      .replace(/\bKaruppukurchi\b/gi, "கருப்புக்குறிச்சி")
      .replace(/\bKaruppukurichy\b/gi, "கருப்புக்குறிச்சி")
      .replace(/\bAvudaiyarkovil\b/gi, "ஆவுடையார்கோவில்")
      .replace(/\bAranthangi\b/gi, "அறந்தாங்கி")
      .replace(/\bManamelkudi\b/gi, "மணமேல்குடி")
      .replace(/\bPudukkottai\b/gi, "புதுக்கோட்டை")
      .replace(/\bTNSTC\b/gi, "அரசுப் போக்குவரத்து")
      .replace(/\bSETC\b/gi, "விரைவுப் போக்குவரத்து")
      .replace(/\bSFT\b/gi, "தனியார்")
      .replace(/\bPMR\b/gi, "பி.எம்.ஆர்")
      .replace(/\bAM\b/g, "காலை")
      .replace(/\bPM\b/g, "மாலை");
  }
  return text;
}

async function translateSingle(fetchImpl, text, targetLang) {
  const prepared = preprocessForTranslation(text);
  const sourceLang = /[A-Za-z]/.test(prepared) ? "en" : "auto";
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(prepared)}`;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : 0;
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      signal: controller ? controller.signal : undefined,
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return postprocessTranslation(text, targetLang);
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      return postprocessTranslation(text, targetLang);
    }
    const translated = data[0]
      .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
      .join("")
      .trim();
    return postprocessTranslation(translated || text, targetLang);
  } catch {
    return postprocessTranslation(text, targetLang);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  let body = request.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body && typeof body === "object" ? body : {};

  const targetLang = String(body.targetLang || "").trim().toLowerCase();
  if (!ALLOWED_LANGS.has(targetLang)) {
    return response.status(400).json({ error: "Unsupported target language." });
  }

  const rawTexts = Array.isArray(body.texts) ? body.texts : [];
  if (!rawTexts.length) {
    return response.status(200).json({ translations: {} });
  }

  const uniqueTexts = [];
  const seen = new Set();
  for (const item of rawTexts) {
    const clean = sanitizeText(item);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    uniqueTexts.push(clean);
    if (uniqueTexts.length >= MAX_ITEMS) break;
  }

  const fetchImpl = globalThis.fetch;
  const translations = {};

  const batchSize = 24;
  for (let i = 0; i < uniqueTexts.length; i += batchSize) {
    const batch = uniqueTexts.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((text) => translateSingle(fetchImpl, text, targetLang))
    );
    batch.forEach((source, idx) => {
      translations[source] = sanitizeText(results[idx]) || source;
    });
  }

  return response.status(200).json({ targetLang, translations });
};
