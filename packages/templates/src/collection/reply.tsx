"use client";

import { useState } from "react";
import { ReplyForm } from "../kit/panels";
import type { ReplyProps } from "../kit/types";

/** Biểu mẫu trả lời nằm thẳng trong thiệp. */
export function InlineReply(props: ReplyProps) {
  const [previous, setPrevious] = useState(props.previous);
  return <ReplyForm {...props} previous={previous} onSent={setPrevious} />;
}
