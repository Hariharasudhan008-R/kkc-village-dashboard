// Serverless live weather proxy for Karuppukurichi Central (Open-Meteo, zero API key)
// Default pin: https://maps.app.goo.gl/LXjTgxPcFBAu3ACi9 (10.0668053, 79.0934544)
const DEFAULT_LAT = 10.0668053;
const DEFAULT_LON = 79.0934544;

function describeWmo(code, isDay) {
  const day = Boolean(isDay);
  if (code === 0) return { label: "Clear Sky", icon: day ? "☀️" : "🌙", badge: "Clear Weather", tip: day ? "Great sunlight for drying grain, farming, and village travel." : "Clear calm night in Karuppukurichi." };
  if (code === 1) return { label: "Mainly Clear", icon: day ? "🌤️" : "🌙", badge: "Good Field Day", tip: day ? "Favourable conditions for morning irrigation and outdoor work." : "Pleasant clear evening with light winds." };
  if (code === 2) return { label: "Partly Cloudy", icon: day ? "⛅" : "☁️", badge: "Mild Weather", tip: "Comfortable conditions for outdoor farming and travel." };
  if (code === 3) return { label: "Overcast", icon: "☁️", badge: "Cloudy Sky", tip: "Overcast skies; keep an eye on the sky before sun-drying crops." };
  if (code === 45 || code === 48) return { label: "Fog / Mist", icon: "🌫️", badge: "Low Visibility", tip: "Drive slowly on main roads during misty hours." };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "🌦️", badge: "Light Drizzle", tip: "Light drizzle reported; protect harvested produce from moisture." };
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return { label: code === 65 || code === 82 ? "Heavy Rain" : "Rain Showers", icon: "🌧️", badge: "Rain Alert", tip: "Rain in the area — avoid field spraying and take care on wet roads." };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️", badge: "Storm Alert", tip: "Thunderstorm alert — stay indoors and avoid open fields or trees." };
  return { label: "Fair Weather", icon: day ? "🌤️" : "🌙", badge: "Live Update", tip: "Live conditions updated for Karuppukurichi." };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawLat = Number(req.query?.lat);
  const rawLon = Number(req.query?.lon);
  const lat = Number.isFinite(rawLat) && rawLat >= -90 && rawLat <= 90 ? rawLat : DEFAULT_LAT;
  const lon = Number.isFinite(rawLon) && rawLon >= -180 && rawLon <= 180 ? rawLon : DEFAULT_LON;

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day` +
    `&timezone=Asia%2FKolkata`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!upstream.ok) {
      return res.status(502).json({ error: "Weather provider unavailable" });
    }
    const json = await upstream.json();
    const cur = json && json.current;
    if (!cur || typeof cur.temperature_2m !== "number") {
      return res.status(502).json({ error: "Invalid weather response" });
    }

    const info = describeWmo(Number(cur.weather_code || 0), cur.is_day);
    const tempC = Math.round(cur.temperature_2m);
    const feelsC = typeof cur.apparent_temperature === "number" ? Math.round(cur.apparent_temperature) : tempC;
    const humidity = Math.round(Number(cur.relative_humidity_2m || 0));
    const wind = Math.round(Number(cur.wind_speed_10m || 0) * 10) / 10;
    const rain = Math.round(Number(cur.precipitation || 0) * 10) / 10;

    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).json({
      source: "open-meteo",
      lat,
      lon,
      tempC,
      feelsC,
      humidity,
      windKmh: wind,
      rainMm: rain,
      weatherCode: Number(cur.weather_code || 0),
      isDay: Boolean(cur.is_day),
      condition: info.label,
      icon: info.icon,
      badge: info.badge,
      tip: info.tip,
      tempText: `${tempC}°C • ${info.label}`,
      metaText: `Feels ${feelsC}°C • Humidity ${humidity}% • Wind ${wind} km/h • Rain ${rain} mm`,
      observedAt: cur.time || new Date().toISOString()
    });
  } catch {
    return res.status(502).json({ error: "Failed to fetch live weather" });
  }
};
