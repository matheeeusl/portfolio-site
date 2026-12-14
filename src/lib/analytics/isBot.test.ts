import { describe, it, expect } from "vitest";
import { isBot } from "./isBot";

const googlebotSmartphone =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.126 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

describe("isBot", () => {
  it.each([
    [
      "Chrome on Windows",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    ],
    [
      "Safari on an iPhone",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
    ],
    ["Firefox on Linux", "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0"],
    [
      "the LinkedIn in-app browser",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.30.1234",
    ],
    [
      "Chrome on a Cubot phone",
      "Mozilla/5.0 (Linux; Android 10; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    ],
  ])("is false for %s", (_name, userAgent) => {
    expect(isBot(userAgent)).toBe(false);
  });

  it.each([
    [
      "headless Chrome",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/126.0.0.0 Safari/537.36",
    ],
    [
      "Lighthouse / PageSpeed",
      "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
    ],
    ["a crawler", "Mozilla/5.0 (compatible; SomeCrawler/1.0)"],
    ["a spider", "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)"],
  ])("is true for %s", (_name, userAgent) => {
    expect(isBot(userAgent)).toBe(true);
  });

  it("is true when there is no user agent", () => {
    expect(isBot(null)).toBe(true);
  });

  it("is true for an empty or blank user agent", () => {
    expect(isBot("")).toBe(true);
    expect(isBot("   ")).toBe(true);
  });

  it("is true for Googlebot, even though it looks like Android Chrome", () => {
    expect(isBot(googlebotSmartphone)).toBe(true);
  });
});
