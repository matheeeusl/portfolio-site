// Hand-written on purpose (#30): only clients that run JS reach the recording
// endpoint, so this lists automated browsers, not every HTTP client.
// "bot" skips Cubot, a phone brand whose model names appear in user agents.
const botPattern = /(?<!cu)bot|crawler|spider|headless|lighthouse/i;

/**
 * Whether a request comes from a known bot, whose views are Bot Views.
 * A missing or blank user agent counts as a bot: every real browser sends one.
 */
export function isBot(userAgent: string | null): boolean {
  if (userAgent === null || userAgent.trim() === "") return true;
  return botPattern.test(userAgent);
}
