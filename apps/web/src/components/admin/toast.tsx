"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";

/** Câu báo ngắn ở cuối màn hình, tự tắt. */
export function useToast(): [ReactNode, (text: string) => void] {
  const [text, setText] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((t: string) => {
    setText(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(""), 4000);
  }, []);
  return [
    <div key="toast" role="status">
      {text && <div id="toast">{text}</div>}
    </div>,
    show,
  ];
}
