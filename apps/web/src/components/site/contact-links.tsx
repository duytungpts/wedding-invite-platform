import type { ContactLink } from "@web/lib/contact";

export function ContactLinks({ links }: { links: ContactLink[] }) {
  return (
    <ul className="ways">
      {links.map((l) => (
        <li key={l.key}>
          <span className="muted">{l.label}</span>
          <a href={l.href} {...(l.key === "phone" ? {} : { target: "_blank", rel: "noopener" })}>
            {l.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
