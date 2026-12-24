const DEFAULT_FEEDBACK_EMAIL = "karuppukurichyivillage@gmail.com";

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs = 5500) {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : 0;
  try {
    return await fetchImpl(url, {
      ...options,
      signal: controller ? controller.signal : undefined
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function resolveFeedbackEmail(fetchImpl) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return DEFAULT_FEEDBACK_EMAIL;

  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/site_content?id=eq.site&select=content`,
      {
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${publishableKey}`,
          "Cache-Control": "no-store"
        }
      },
      3000
    );
    if (!res.ok) return DEFAULT_FEEDBACK_EMAIL;
    const rows = await readJson(res);
    const email = rows?.[0]?.content?.adminConfig?.feedbackEmail;
    return typeof email === "string" && email.includes("@") ? email.trim() : DEFAULT_FEEDBACK_EMAIL;
  } catch {
    return DEFAULT_FEEDBACK_EMAIL;
  }
}

async function sendViaResend(fetchImpl, apiKey, targetEmail, { name, phone, rating, message, submittedAt }) {
  const fromAddress = (process.env.RESEND_FROM_EMAIL || "KKC Dashboard <onboarding@resend.dev>").trim();
  const ratingText = rating ? `${rating} / 5 Stars` : "Not rated";
  const res = await fetchWithTimeout(
    fetchImpl,
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [targetEmail],
        subject: `Karuppukurichi Feedback from ${name}`,
        text: `Name: ${name}\nPhone: ${phone || "Not provided"}\nApp Rating: ${ratingText}\nSubmitted: ${submittedAt}\n\nMessage:\n${message}`
      })
    },
    5500
  );
  const payload = await readJson(res);
  if (!res.ok) {
    throw new Error(payload?.message || `Resend failed (${res.status})`);
  }
  return { provider: "resend", id: payload?.id || "" };
}

async function sendViaWeb3Forms(fetchImpl, accessKey, { name, phone, rating, message, submittedAt }) {
  const ratingText = rating ? `${rating} / 5 Stars` : "Not rated";
  const res = await fetchWithTimeout(
    fetchImpl,
    "https://api.web3forms.com/submit",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Karuppukurichi Feedback from ${name}`,
        from_name: "KKC Village Dashboard",
        name,
        phone: phone || "Not provided",
        appRating: ratingText,
        submittedAt,
        message
      })
    },
    5500
  );
  const payload = await readJson(res);
  const msg = String(payload?.message || "");
  if (/<!doctype html|<html|just a moment|cloudflare/i.test(msg)) {
    throw new Error("Server relay blocked by anti-bot check.");
  }
  if (!res.ok || payload?.success === false) {
    throw new Error(msg || `Web3Forms failed (${res.status})`);
  }
  return { provider: "web3forms" };
}

async function sendViaFormSubmit(fetchImpl, targetEmail, originUrl, { name, phone, message, submittedAt }) {
  const res = await fetchWithTimeout(
    fetchImpl,
    `https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: originUrl,
        Referer: `${originUrl}/`
      },
      body: JSON.stringify({
        name,
        phone: phone || "Not provided",
        message,
        submittedAt,
        _subject: `Karuppukurichi Feedback from ${name}`,
        _captcha: "false",
        _template: "table"
      })
    },
    5500
  );
  const payload = await readJson(res);
  const msg = String(payload?.message || "");
  if (/<!doctype html|<html|just a moment|cloudflare/i.test(msg)) {
    const err = new Error("Direct email service is temporarily unavailable. Please try again shortly.");
    err.code = "delivery_unavailable";
    throw err;
  }
  if (/needs?\s*activation|activate\s*form/i.test(msg)) {
    const err = new Error(msg);
    err.code = "needs_activation";
    throw err;
  }
  if (!res.ok || payload?.success === "false" || payload?.success === false) {
    throw new Error(msg || `FormSubmit failed (${res.status})`);
  }
  return { provider: "formsubmit" };
}

module.exports = async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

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

  const name = String(body.name || "").trim().slice(0, 80);
  const phone = String(body.phone || "").trim().slice(0, 20);
  const ratingRaw = Number(body.rating);
  const rating = Number.isInteger(ratingRaw) && ratingRaw >= 1 && ratingRaw <= 5 ? ratingRaw : 0;
  const message = String(body.message || "").trim().slice(0, 1000);
  const submittedAt = String(body.submittedAt || new Date().toLocaleString()).slice(0, 80);

  if (!name || !message) {
    return response.status(400).json({ error: "Name and message are required." });
  }

  const fetchImpl = globalThis.fetch;
  const targetEmail = await resolveFeedbackEmail(fetchImpl);
  if (!targetEmail) {
    return response.status(400).json({ error: "Admin feedback email is not configured.", code: "not_configured" });
  }

  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  if (resendKey) {
    try {
      const result = await sendViaResend(fetchImpl, resendKey, targetEmail, { name, phone, rating, message, submittedAt });
      return response.status(200).json({ ok: true, ...result });
    } catch (error) {
      return response.status(502).json({ error: error.message, code: "resend_failed" });
    }
  }

  const web3FormsKey = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();
  if (web3FormsKey) {
    try {
      const result = await sendViaWeb3Forms(fetchImpl, web3FormsKey, { name, phone, rating, message, submittedAt });
      return response.status(200).json({ ok: true, ...result });
    } catch (error) {
      return response.status(502).json({ error: error.message, code: "web3forms_failed" });
    }
  }

  const host = request.headers?.host || "kkc-village-dashboard-loard.vercel.app";
  const originUrl = host.startsWith("http") ? host : `https://${host}`;
  try {
    const result = await sendViaFormSubmit(fetchImpl, targetEmail, originUrl, {
      name,
      phone,
      message,
      submittedAt
    });
    return response.status(200).json({ ok: true, ...result });
  } catch (error) {
    if (error.code === "needs_activation") {
      return response.status(502).json({
        error: `Please activate FormSubmit by clicking the activation link sent to ${targetEmail} (check Spam too).`,
        code: "needs_activation"
      });
    }
    return response.status(502).json({
      error: error.message || "Email relay timed out or failed.",
      code: "delivery_unavailable"
    });
  }
};
