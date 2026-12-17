/**
 * Environment configuration, validated once at startup. The API refuses to
 * start with a missing or weak secret instead of running half-configured.
 * Secrets live in environment variables only.
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Monorepo root .env for local dev; on Render the variables are injected.
if (process.env.NODE_ENV !== "test") {
  dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });
}

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT:     z.coerce.number().int().positive().default(3001),

  DATABASE_URL: z.string().min(1),

  /** Public origin of the web app. The API is served under it via the Next.js rewrite. */
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),

  /** HMAC key for short-lived signed values (Google sign-in state). */
  AUTH_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -hex 32)"),

  /** Express `trust proxy` setting: number of hops, or a preset like "loopback". */
  TRUST_PROXY: z.string().default("loopback"),

  GOOGLE_CLIENT_ID:     z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  RESEND_API_KEY:  z.string().optional(),
  SENDER_EMAIL:    z.string().email().default("noreply@example.com"),
  EMAIL_FROM_NAME: z.string().default("Kiln"),
});

// Treat template placeholders (REPLACE_ME..., your-...) and blanks as unset.
for (const k of Object.keys(schema.shape)) {
  const v = process.env[k];
  if (v !== undefined && (v.trim() === "" || /^(REPLACE_ME|your[-_])/i.test(v))) delete process.env[k];
}

// Older deployments of this template set JWT_SECRET; accept it as AUTH_SECRET.
if (!process.env.AUTH_SECRET && process.env.JWT_SECRET) process.env.AUTH_SECRET = process.env.JWT_SECRET;

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("FATAL: invalid environment configuration");
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

const e = parsed.data;
const isProduction = e.NODE_ENV === "production";

if (isProduction) {
  // Google and email are optional so a freshly bootstrapped project starts.
  // Without Google, the sign-in page shows the button as "not set up yet".
  if (!e.GOOGLE_CLIENT_ID || !e.GOOGLE_CLIENT_SECRET) console.warn("WARNING: Google sign-in not configured; Admins and Managers cannot sign in until it is.");
  // Email is optional: added Admins and Managers can sign in with Google without it.
  if (!e.RESEND_API_KEY) console.warn("WARNING: RESEND_API_KEY not set; invitation emails will not be sent.");
  if (!e.FRONTEND_URL.startsWith("https://")) {
    console.error("FATAL: FRONTEND_URL must be https in production");
    process.exit(1);
  }
}

const env = {
  ...e,
  isProduction,
  isTest: e.NODE_ENV === "test",
  FRONTEND_ORIGIN: new URL(e.FRONTEND_URL).origin,
  googleEnabled: Boolean(e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET),
  BCRYPT_ROUNDS: 12,
} as const;

export default env;
