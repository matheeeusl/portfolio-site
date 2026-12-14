import { describe, it, expect } from "vitest";
import { deviceClass } from "./deviceClass";

const iPhoneSafari =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

const iPadSafari =
  "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

const androidTabletChrome =
  "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const androidPhoneChrome =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

const windowsChrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
// iPadOS 13+ Safari asks for desktop sites and sends a Mac user agent.
const iPadOSDesktopMode =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";

describe("deviceClass", () => {
  it("is desktop for Chrome on Windows", () => {
    expect(deviceClass(windowsChrome)).toBe("desktop");
  });

  it("is desktop for an iPad that sends a Mac user agent: indistinguishable without client hints", () => {
    expect(deviceClass(iPadOSDesktopMode)).toBe("desktop");
  });

  it("is desktop for an empty user agent", () => {
    expect(deviceClass("")).toBe("desktop");
  });

  it("is tablet for Android without the Mobile token", () => {
    expect(deviceClass(androidTabletChrome)).toBe("tablet");
  });

  it("is mobile for Android with the Mobile token", () => {
    expect(deviceClass(androidPhoneChrome)).toBe("mobile");
  });

  it("is tablet for Safari on an iPad, despite the Mobile token", () => {
    expect(deviceClass(iPadSafari)).toBe("tablet");
  });

  it("is mobile for Safari on an iPhone", () => {
    expect(deviceClass(iPhoneSafari)).toBe("mobile");
  });
});
