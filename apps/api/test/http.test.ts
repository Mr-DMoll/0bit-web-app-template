import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { HttpStatus } from "@repo/types";

const app = createApp();
const ORIGIN = "http://localhost:3000";

describe("HTTP security", () => {
  it("serves health without auth", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(HttpStatus.OK);
  });

  it("refuses state-changing requests without our Origin (CSRF)", async () => {
    const none = await request(app).post("/api/v1/auth/login").send({ username: "abc", password: "x" });
    expect(none.status).toBe(HttpStatus.FORBIDDEN);
    const evil = await request(app).post("/api/v1/auth/login").set("Origin", "http://localhost:3000.evil.com").send({});
    expect(evil.status).toBe(HttpStatus.FORBIDDEN);
  });

  it("validates input before touching the database", async () => {
    const res = await request(app).post("/api/v1/auth/register").set("Origin", ORIGIN)
      .send({ firstName: "", username: "a", password: "short" });
    expect(res.status).toBe(HttpStatus.BAD_REQUEST);
  });

  it("Super Admin sign-in validates input and has no 2FA step", async () => {
    const res = await request(app).post("/api/v1/auth/staff/login").set("Origin", ORIGIN).send({ username: "", password: "" });
    expect(res.status).toBe(HttpStatus.BAD_REQUEST);
    expect((await request(app).post("/api/v1/auth/staff/2fa").set("Origin", ORIGIN).send({})).status).toBe(HttpStatus.NOT_FOUND);
  });

  it("requires a session for /me, Super Admin and Admin routes", async () => {
    expect((await request(app).get("/api/v1/auth/me")).status).toBe(HttpStatus.UNAUTHORIZED);
    expect((await request(app).get("/api/v1/super/admins")).status).toBe(HttpStatus.UNAUTHORIZED);
    expect((await request(app).get("/api/v1/admin/managers")).status).toBe(HttpStatus.UNAUTHORIZED);
    expect((await request(app).get("/api/v1/admin/users")).status).toBe(HttpStatus.UNAUTHORIZED);
    expect((await request(app).get("/api/v1/activity")).status).toBe(HttpStatus.UNAUTHORIZED);
  });

  it("sends security headers, no CORS, no caching of auth responses", async () => {
    const res = await request(app).get("/api/v1/auth/me").set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("redirects Google sign-in back with a friendly error when not configured", async () => {
    const res = await request(app).get("/api/v1/auth/google");
    expect(res.status).toBe(HttpStatus.FOUND);
    expect(res.headers.location).toBe(`${ORIGIN}/login?error=google_unavailable`);
  });
});
