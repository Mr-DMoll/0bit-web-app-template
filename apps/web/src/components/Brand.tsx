import Link from "next/link";
import { APP } from "@repo/types";

/** Product name from packages/types/src/app.ts. Swap the mark for a logo when the design lands. */
export function Brand({ href = "/", sub }: { href?: string; sub?: string }) {
  return (
    <Link href={href} className="brand">
      <span className="brand-mark" aria-hidden>{APP.name.trim()[0]?.toUpperCase()}</span>
      <span>
        {APP.name}
        {sub && <span className="badge" style={{ marginLeft: 8 }}>{sub}</span>}
      </span>
    </Link>
  );
}
