// SILENT QUALITY - bot-router (Netlify Edge Function)
//
// Lengo:
//   Binadamu  -> Flutter app (/app/...)
//   Bots/AI   -> HTML tuli (/ kwa Kiingereza, /sw/ kwa Kiswahili)
//
// Njia zinazoshughulikiwa (angalia config chini):
//   "/" na "/sw/"  : binadamu hupelekwa kwenye Flutter app; bots hupata HTML tuli
//   "/app/..."     : bots hupewa HTML tuli; binadamu hupita kwenye Flutter kama kawaida

const BOT_PATTERNS = [
  "googlebot", "google-extended", "googleother", "bingbot", "bingpreview", "yandex",
  "duckduckbot", "baiduspider", "applebot", "slurp",
  "gptbot", "chatgpt-user", "oai-searchbot", "claudebot", "claude-searchbot",
  "claude-user", "anthropic-ai", "perplexitybot", "perplexity-user", "meta-externalagent",
  "bytespider", "ccbot", "cohere-ai", "amazonbot", "petalbot",
  "facebookexternalhit", "twitterbot", "linkedinbot", "whatsapp", "telegrambot", "slackbot",
  "discordbot", "semrushbot", "ahrefsbot",
];
// Mtego wa ziada kwa bots wasiojulikana kwa jina
const GENERIC_BOT = /\b(bot|crawler|spider|crawl|scraper|preview)\b/i;

const STATIC_FILE = /\.(js|mjs|css|png|jpe?g|gif|webp|svg|ico|json|xml|txt|wasm|woff2?|ttf|otf|map|symbols)$/i;

function withVary(res) {
  try { res.headers.set("Vary", "User-Agent"); } catch (_) { /* headers zisizobadilika */ }
  return res;
}

export default async (request, context) => {
  const url = new URL(request.url);
  const path = url.pathname;
  const uaRaw = request.headers.get("user-agent") || "";
  const ua = uaRaw.toLowerCase();

  if (STATIC_FILE.test(path)) return context.next();

  const isBot = BOT_PATTERNS.some((b) => ua.includes(b)) || GENERIC_BOT.test(uaRaw);

  const isLanding = path === "/" || path === "/sw" || path === "/sw/";
  const isApp = path === "/app" || path.startsWith("/app/");

  if (isLanding) {
    if (isBot) return withVary(await context.next());            // bot -> HTML tuli
    const target = path.startsWith("/sw") ? "/app/sw" : "/app/en"; // binadamu -> Flutter
    const res = Response.redirect(new URL(target, url.origin).toString(), 302);
    return withVary(res);
  }

  if (isApp) {
    if (!isBot) return withVary(await context.next());           // binadamu -> Flutter
    const isSwahili = path === "/app/sw" || path.startsWith("/app/sw/");
    return withVary(await context.rewrite(isSwahili ? "/sw/" : "/")); // bot -> HTML tuli
  }

  return context.next();
};

export const config = {
  path: ["/", "/sw", "/sw/", "/app", "/app/*"],
  excludedPath: ["/app/assets/*", "/app/canvaskit/*", "/app/icons/*"],
};
