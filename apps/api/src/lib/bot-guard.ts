const BLOCKED_METHODS: Record<string, true> = { POST: true, PUT: true, PATCH: true, DELETE: true };

const BOT_UA =
  /(curl|wget|python-requests|python-urllib|scrapy|httpclient|go-http-client|okhttp|libwww-perl|node-fetch|axios\/|bot\b|crawler|spider|slurp|bingpreview|yandex|baiduspider|petalbot|semrush|ahrefs|mj12bot|dotbot|facebookexternalhit|gptbot|ccbot|claudebot|perplexitybot)/i;

export const BOT_METHODS = BLOCKED_METHODS;

export function isBlockedBot(userAgent: string | undefined): boolean {
  if (!userAgent) return true;
  return BOT_UA.test(userAgent);
}
