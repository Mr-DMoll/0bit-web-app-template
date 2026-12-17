import Link from "next/link";
import type { NavSection } from "@/config/nav";
import { Placeholder } from "./Placeholder";

/**
 * A sidebar section: heading, its tabs (as links, so each tab has a URL) and
 * the placeholder for the selected tab. Pages pass real content as children
 * when a tab is built; until then the placeholder shows.
 */
export function SectionPage({ section, tabId, children }: { section: NavSection; tabId?: string; children?: React.ReactNode }) {
  const tab = section.tabs.find((t) => t.id === tabId) ?? section.tabs[0]!;
  const many = section.tabs.length > 1;
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{section.label}</h1>
          <p>{section.summary}</p>
        </div>
      </div>
      {many && (
        <div className="tabs" role="tablist" aria-label={`${section.label} tabs`}>
          {section.tabs.map((t) => (
            <Link key={t.id} role="tab" className="tab" aria-selected={t.id === tab.id}
              href={t.id === section.tabs[0]!.id ? section.href : `${section.href}?tab=${t.id}`}>
              {t.label}
            </Link>
          ))}
        </div>
      )}
      {children ?? <Placeholder title={many ? `${section.label} › ${tab.label}` : section.label} items={tab.items} />}
    </>
  );
}
