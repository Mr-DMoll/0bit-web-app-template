import { APP } from "@repo/types";
import { Placeholder } from "@/components/Placeholder";
import { getServerSession } from "@/lib/server-auth";

/**
 * End-user home. Ready so every sign-in (username and Google) can be tested
 * end to end; replace the placeholder with your product's first screen.
 */
export default async function UserHome() {
  const session = await getServerSession();
  const firstName = session?.user.firstName ?? "there";
  return (
    <div className="stack" style={{ ["--gap" as string]: "24px", maxWidth: 760 }}>
      <div className="page-head">
        <div>
          <h1>Hi {firstName}</h1>
          <p>You are signed in to {APP.name}.</p>
        </div>
      </div>
      <Placeholder title="Your home" items={[
        "Your profile",
        "What this product does for you",
        "Your next step",
      ]} />
    </div>
  );
}
