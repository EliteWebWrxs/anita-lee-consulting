import { describe, expect, it } from "vitest";
import { gaSessionCookieName, parseGaClientId, parseGaSessionId, readGaIds } from "./ga-cookies";

describe("GA4 cookie parsing", () => {
  it("reads the client id from _ga", () => {
    expect(parseGaClientId("GA1.1.1234567890.1700000000")).toBe("1234567890.1700000000");
    expect(parseGaClientId("GA1.1.abc.def")).toBeNull();
    expect(parseGaClientId(undefined)).toBeNull();
  });

  it("reads the session id from both cookie formats", () => {
    expect(parseGaSessionId("GS1.1.1700000000.5.1.1700000100.0.0.0")).toBe("1700000000");
    expect(parseGaSessionId("GS2.1.s1700000000$o5$g1$t1700000100$j0$l0$h0")).toBe("1700000000");
    expect(parseGaSessionId("garbage")).toBeNull();
  });

  it("no consent (no cookies) means no ids", () => {
    expect(readGaIds(() => undefined, "G-ABC123")).toEqual({ clientId: null, sessionId: null });
    expect(gaSessionCookieName("G-ABC123")).toBe("_ga_ABC123");
    expect(gaSessionCookieName("")).toBeNull();
  });
});
