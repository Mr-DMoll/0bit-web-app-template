import { describe, expect, it } from "vitest";
import { signValue, verifyValue } from "../src/lib/crypto.js";

const SECRET = "x".repeat(40);

describe("signed values", () => {
  it("round-trips data for the same purpose", () => {
    const token = signValue(SECRET, "state", { uid: "u1" }, 60_000);
    expect(verifyValue<{ uid: string }>(SECRET, "state", token)?.uid).toBe("u1");
  });

  it("rejects a value issued for another purpose", () => {
    const token = signValue(SECRET, "other", { uid: "u1" }, 60_000);
    expect(verifyValue(SECRET, "state", token)).toBeNull();
  });

  it("rejects a tampered payload", () => {
    const token = signValue(SECRET, "state", { uid: "u1" }, 60_000);
    const [, mac] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "admin", p: "state", exp: Date.now() + 60_000 })).toString("base64url");
    expect(verifyValue(SECRET, "state", `${forged}.${mac}`)).toBeNull();
  });

  it("rejects an expired value", () => {
    const token = signValue(SECRET, "state", { uid: "u1" }, -1);
    expect(verifyValue(SECRET, "state", token)).toBeNull();
  });

  it("rejects a value signed with another secret", () => {
    const token = signValue("y".repeat(40), "state", { uid: "u1" }, 60_000);
    expect(verifyValue(SECRET, "state", token)).toBeNull();
  });
});

