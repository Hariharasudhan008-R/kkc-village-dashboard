module.exports = function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const web3formsAccessKey = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();

  if (!supabaseUrl || !publishableKey) {
    return response.status(503).json({ error: "Supabase is not configured for this deployment." });
  }

  const config = { supabaseUrl, publishableKey };
  if (web3formsAccessKey) {
    config.web3formsAccessKey = web3formsAccessKey;
  }

  return response.status(200).json(config);
};
