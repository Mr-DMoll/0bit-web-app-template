import Link from "next/link";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

export function PublicHeader({ showSignIn = true }: { showSignIn?: boolean }) {
  return (
    <header className="site-header">
      <Brand />
      <span className="spacer" />
      <ThemeToggle />
      {showSignIn && <Link href="/login" className="btn btn-primary">Sign in</Link>}
    </header>
  );
}
