"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InvitationContent } from "@wedding/core/client";
import { callApi } from "../api";

export interface DraftValue {
  content: InvitationContent;
  templateId: string;
}

export type SaveState = { kind: "saved" } | { kind: "saving" } | { kind: "retry"; error: string } | { kind: "blocked"; error: string };

const WAIT_MS = 1000;
const RETRY_MS = 5000;
/** Gõ liền tay thì gộp thành một bước hoàn tác. */
const STEP_MS = 800;
const MAX_STEPS = 50;

/**
 * Giữ nháp và tự lưu sau một giây ngừng gõ. Mỗi lúc chỉ có một lượt lưu, nên số lần lưu luôn đúng thứ tự.
 * Khi có người khác sửa cùng thiệp (409) thì ngừng lưu hẳn để không ghi đè.
 */
export function useDraft(id: string, initial: DraftValue & { revision: number }, onSaved: () => void) {
  const [value, setValue] = useState<DraftValue>({ content: initial.content, templateId: initial.templateId });
  const [revision, setRevision] = useState(initial.revision);
  const [state, setState] = useState<SaveState>({ kind: "saved" });
  const live = useRef({ value, revision: initial.revision, dirty: false, blocked: false });
  const history = useRef({ past: [] as DraftValue[], next: [] as DraftValue[], at: 0 });
  const running = useRef<Promise<void> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saved = useRef(onSaved);
  saved.current = onSaved;

  const save = useCallback(async (): Promise<void> => {
    clearTimeout(timer.current);
    while (running.current) await running.current;
    const now = live.current;
    if (!now.dirty || now.blocked) return;
    running.current = (async () => {
      now.dirty = false;
      setState({ kind: "saving" });
      const r = await callApi<{ revision: number }>(`/api/admin/invitations/${id}/draft`, {
        method: "PUT",
        keepalive: true,
        json: { revision: now.revision, ...now.value },
      });
      if (r.ok) {
        now.revision = r.data.revision;
        setRevision(r.data.revision);
        if (!now.dirty) setState({ kind: "saved" });
        saved.current();
      } else {
        now.dirty = true;
        const again = r.status === 0 || r.status >= 500;
        // 400: ô nhập chưa đúng, lần sửa sau sẽ tự lưu lại. Các lỗi còn lại thì sửa tiếp cũng không lưu được
        if (!again && r.status !== 400) now.blocked = true;
        setState({ kind: now.blocked ? "blocked" : "retry", error: r.error });
        if (again) timer.current = setTimeout(() => void save(), RETRY_MS);
      }
    })();
    await running.current;
    running.current = null;
  }, [id]);

  const put = useCallback(
    (next: DraftValue) => {
      live.current.value = next;
      live.current.dirty = true;
      setValue(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void save(), WAIT_MS);
    },
    [save],
  );

  const update = useCallback(
    (change: (v: DraftValue) => DraftValue) => {
      const h = history.current;
      if (Date.now() - h.at > STEP_MS) h.past = [...h.past, live.current.value].slice(-MAX_STEPS);
      h.at = Date.now();
      h.next = [];
      put(change(live.current.value));
    },
    [put],
  );

  const step = useCallback(
    (from: "past" | "next", to: "past" | "next") => {
      const h = history.current;
      const value = h[from].pop();
      if (!value) return;
      h[to].push(live.current.value);
      h.at = 0;
      put(value);
    },
    [put],
  );

  /** Lưu ngay phần đang chờ. Trả số lần lưu mới nhất, hoặc null khi chưa lưu được. */
  const flush = useCallback(async (): Promise<number | null> => {
    await save();
    return live.current.dirty ? null : live.current.revision;
  }, [save]);

  useEffect(() => {
    const leave = () => void save();
    const warn = (e: BeforeUnloadEvent) => {
      if (live.current.blocked || !live.current.dirty) return;
      void save();
      e.preventDefault();
    };
    addEventListener("pagehide", leave);
    addEventListener("beforeunload", warn);
    return () => {
      removeEventListener("pagehide", leave);
      removeEventListener("beforeunload", warn);
      clearTimeout(timer.current);
    };
  }, [save]);

  return { value, revision, state, update, flush, dirty: live.current.dirty, undo: history.current.past.length ? () => step("past", "next") : null, redo: history.current.next.length ? () => step("next", "past") : null };
}
