/**
 * Seeds the ONE Super Admin account. Add your project's default settings here.
 *
 * Run explicitly: `pnpm db:seed`. The API never seeds on startup.
 * - SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (≥ 14 chars) must be set.
 * - The password is never printed or logged.
 * - Re-running never changes an existing Super Admin; it refuses to create a second one.
 * - SUPER_ADMIN_USERNAME is optional; without it, sign in with the email.
 */
import * as dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env"), quiet: true });

const BCRYPT_ROUNDS = 12;

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing from .env");

  const email    = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const username = process.env.SUPER_ADMIN_USERNAME?.trim().toLowerCase() || null;
  if (!email)    throw new Error("SUPER_ADMIN_EMAIL is required");
  if (!password || password.length < 14) {
    throw new Error("SUPER_ADMIN_PASSWORD is required and must be at least 14 characters");
  }

  const pool   = new pg.Pool({ connectionString: url });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const existing = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN" } });
    if (existing) {
      console.log("Super Admin already exists — nothing changed.");
      return;
    }

    await prisma.user.create({
      data: {
        role:         "SUPER_ADMIN",
        status:       "ACTIVE",
        email,
        username,
        passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
        firstName:    "Super",
        lastName:     "Admin",
      },
    });
    console.log(`Super Admin created. Sign in at /staff with ${username ? `username "${username}"` : `email ${email}`}.`);
    console.log("Remove SUPER_ADMIN_PASSWORD from .env once you have signed in.");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
