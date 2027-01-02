import type { SitePageSection } from "@wedding/core";

/** Các mục nội dung studio tự viết. */
export function Sections({ sections }: { sections: SitePageSection[] }) {
  if (sections.length === 0) return null;
  return (
    <div className="gs">
      {sections.map((s, i) => (
        <div key={i}>
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </div>
      ))}
    </div>
  );
}
