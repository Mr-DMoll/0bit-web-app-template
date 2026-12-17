import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // These tests never reach a database; the URL only satisfies config validation.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://test:test@127.0.0.1:1/none",
      FRONTEND_URL: "http://localhost:3000",
      AUTH_SECRET: "test-auth-secret-test-auth-secret-0123456789",
    },
  },
  resolve: { conditions: ["source"] },
});
