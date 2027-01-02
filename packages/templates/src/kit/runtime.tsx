"use client";

import { useEffect, useRef, useState } from "react";
import { startMotion } from "./motion";
import { Music } from "./music";
import { GiftPanel, LeadForm, ReplyForm } from "./panels";
import type { ReplyProps } from "./types";

type Panel = "rsvp" | "gift" | "lead";

export function CardRuntime({ music, version, studio, ...reply }: ReplyProps & { music: string | null; version: string; studio: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [previous, setPrevious] = useState(reply.previous);

  useEffect(() => startMotion(dialog.current!.closest<HTMLElement>(".thiep")!), [version]);

  useEffect(() => {
    if (reply.mode !== "guest") return;
    void fetch(`/api/invitations/${reply.slug}/open`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guestKey: reply.guestKey }),
    }).catch(() => {});
  }, [reply.mode, reply.slug, reply.guestKey]);

  useEffect(() => {
    const root = dialog.current!.closest(".thiep")!;
    const onClick = (e: Event) => {
      const button = (e.target as Element).closest<HTMLElement>("[data-open]");
      if (button) setPanel(button.dataset.open as Panel);
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (panel) dialog.current!.showModal();
  }, [panel]);

  const close = () => dialog.current!.close();
  return (
    <>
      {music && <Music src={music} key={music} />}
      <dialog ref={dialog} aria-labelledby="hop-tieu-de" onClose={() => setPanel(null)} onClick={(e) => e.target === e.currentTarget && close()}>
        {panel === "rsvp" && <ReplyForm {...reply} previous={previous} onSent={setPrevious} onClose={close} />}
        {panel === "gift" && <GiftPanel mode={reply.mode} slug={reply.slug} onClose={close} />}
        {panel === "lead" && studio && <LeadForm {...reply} studio={studio} onClose={close} />}
      </dialog>
    </>
  );
}
