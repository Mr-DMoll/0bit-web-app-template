import Link from "next/link";
import { APP } from "@repo/types";

/** The Kiln mark: a kiln arch with a lit door. `door` takes the accent colour. */
export function BrandMark({ size = 28, stroke = "currentColor", strokeWidth = 2.4 }: { size?: number; stroke?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <path d="M4 26V13a10 10 0 0 1 20 0v13" fill="none" stroke={stroke} strokeWidth={strokeWidth} />
      <path d="M10 26v-6a4 4 0 0 1 8 0v6" fill="var(--accent)" />
    </svg>
  );
}

/** Product mark + name (name from packages/types/src/app.ts). */
export function Brand({ href = "/", sub, size = 28 }: { href?: string; sub?: string; size?: number }) {
  return (
    <Link href={href} className="brand" aria-label={`${APP.name} home`}>
      <BrandMark size={size} />
      <span className="brand-name">{APP.name}</span>
      {sub && <span className="badge">{sub}</span>}
    </Link>
  );
}
