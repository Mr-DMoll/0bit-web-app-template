import bcrypt from "bcryptjs";
import env from "../config/env.config.js";

// A real bcrypt hash of a random value. Comparing against it when the user
// does not exist keeps response time the same, so usernames cannot be probed.
const DUMMY_HASH = bcrypt.hashSync(`dummy-${Date.now()}-${Math.random()}`, env.BCRYPT_ROUNDS);

export const hashPassword = (plain: string): Promise<string> =>
  bcrypt.hash(plain, env.BCRYPT_ROUNDS);

/** Always runs one bcrypt comparison, whether or not a hash exists. */
export async function verifyPassword(plain: string, hash: string | null | undefined): Promise<boolean> {
  const ok = await bcrypt.compare(plain, hash || DUMMY_HASH);
  return Boolean(hash) && ok;
}
