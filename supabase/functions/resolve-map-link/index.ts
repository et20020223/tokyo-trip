// Public, read-only. Fetch only a short code on a fixed host, never the redirect target.
const origin = "https://et20020223.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey",
  "Cache-Control": "no-store",
};
const reply = (url: string, status = 200) => Response.json({url}, {status, headers});
Deno.serve(async req => {
  if (req.headers.get("origin") !== origin) return reply("", 403);
  if (req.method === "OPTIONS") return new Response(null, {headers});
  if (req.method !== "POST") return reply("", 405);
  try {
    const length = Number(req.headers.get("content-length"));
    if (!length || length > 160) return reply("", 400);
    const {code, legacy} = await req.json();
    if (typeof code !== "string" || !/^[a-zA-Z0-9_-]{4,90}$/.test(code)) return reply("", 400);
    const host = legacy === true ? "https://goo.gl/maps/" : "https://maps.app.goo.gl/";
    const response = await fetch(host + code, {redirect:"manual", signal:AbortSignal.timeout(6500)});
    await response.body?.cancel();
    const location = response.headers.get("location");
    if (!location || response.status < 300 || response.status >= 400) return reply("", 422);
    const url = new URL(location);
    if (url.protocol !== "https:" || url.port || url.username || url.password ||
      !/^(www\.|maps\.)?google\.(com|co\.jp|com\.tw)$/.test(url.hostname) ||
      !(url.hostname.startsWith("maps.") || /^\/maps(\/|$)/.test(url.pathname))) return reply("", 422);
    return reply(url.href);
  } catch {
    return reply("", 502);
  }
});
