const ALLOWED_LANGS = new Set([
  "ta", "hi", "te", "ml", "kn", "bn", "mr", "gu", "pa", "or",
  "as", "ur", "sa", "kok", "mai", "ne", "ks", "sd", "doi", "mni", "brx", "sat"
]);

const MAX_ITEMS = 90;
const MAX_TEXT_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 3500;

function sanitizeText(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
}

async function translateSingle(fetchImpl, text, targetLang) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : 0;
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      signal: controller ? controller.signal : undefined,
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return text;
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;
    const translated = data[0]
      .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
      .join("")
      .trim();
    return translated || text;
  } catch {
    return text;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = async function handler(request, response) {
  response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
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

  // Translate in large parallel batches for snappy response time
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
