/**
 * House rule: every endpoint is documented in Swagger (src/docs/openapi.ts).
 * This test lists the routes Express actually serves and compares them with
 * the spec, both ways, so a new route without docs (or stale docs) fails CI.
 */
import request from "supertest";
import { describe, expect, it } from "vitest";
import { APP, HttpStatus } from "@repo/types";
import { API, ROUTE_MOUNTS, createApp } from "../src/app.js";
import { openApiSpec } from "../src/docs/openapi.js";

type Layer = { route?: { path: string; methods: Record<string, boolean> } };

function servedRoutes(): string[] {
  const out = ["get /health"];
  for (const { prefix, router } of ROUTE_MOUNTS) {
    for (const layer of (router as unknown as { stack: Layer[] }).stack) {
      if (!layer.route) continue;
      const path = (prefix + (layer.route.path === "/" ? "" : layer.route.path)).slice(API.length).replace(/:(\w+)/g, "{$1}");
      for (const method of Object.keys(layer.route.methods)) out.push(`${method} ${path}`);
    }
  }
  return out.sort();
}

function documentedRoutes(): string[] {
  return Object.entries(openApiSpec.paths)
    .flatMap(([path, ops]) => Object.keys(ops).map((method) => `${method} ${path}`))
    .sort();
}

describe("OpenAPI / Swagger", () => {
  it("documents every route the API serves, and nothing that does not exist", () => {
    expect(documentedRoutes()).toEqual(servedRoutes());
  });

  it("serves the spec and the Swagger UI", async () => {
    const app = createApp();
    const spec = await request(app).get("/api/v1/openapi.json");
    expect(spec.status).toBe(HttpStatus.OK);
    expect(spec.body.openapi).toBe("3.0.3");

    const ui = await request(app).get("/api/v1/docs");
    expect(ui.status).toBe(HttpStatus.OK);
    expect(ui.text).toContain('<base href="/api/v1/docs/">');

    const init = await request(app).get("/api/v1/docs/swagger-ui-init.js");
    expect(init.status).toBe(HttpStatus.OK);
    expect(init.text).toContain(`${APP.name} API`);

    const bundle = await request(app).get("/api/v1/docs/swagger-ui-bundle.js");
    expect(bundle.status).toBe(HttpStatus.OK);
  });
});
