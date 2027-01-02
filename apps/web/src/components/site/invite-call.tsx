import Link from "next/link";

/** Lời mời để lại số điện thoại ở cuối trang. */
export function InviteCall({ title, button }: { title: string; button: string }) {
  return (
    <section className="moi">
      <h2>{title}</h2>
      <Link className="btn" href="/lien-he">
        {button}
      </Link>
    </section>
  );
}
