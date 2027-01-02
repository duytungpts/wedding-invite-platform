"use client";

import { useState } from "react";
import { NEUTRAL, type InvitationContent } from "@wedding/core/client";
import type { TemplateChoice } from "@web/lib/templates";

type Style = InvitationContent["style"];

export function ColorPicker({ style, coverColor, template, onChange }: { style: Style; coverColor: string | undefined; template: TemplateChoice; onChange: (s: Style) => void }) {
  const [own, setOwn] = useState(style.mode === "custom" ? style.accent : "#7a3b5e");
  if (template.colors) {
    return (
      <p className="hint">Mẫu {template.name} có màu riêng, không đổi theo ảnh bìa.</p>
    );
  }
  const choice = (label: string, color: string, value: Style, checked: boolean) => (
    <label key={label}>
      <input type="radio" name="style" checked={checked} onChange={() => onChange(value)} />
      <i style={{ background: color }} />
      {label}
    </label>
  );
  return (
    <fieldset className="cols">
      <legend>Màu của thiệp</legend>
      {choice(template.design ? "Theo mẫu" : "Theo ảnh bìa", template.design?.theme.strong ?? coverColor ?? NEUTRAL.dark, { mode: "photo" }, style.mode === "photo")}
      {template.presets.map((p) => choice(p.name, p.colors.dark, { mode: "preset", id: p.id }, style.mode === "preset" && style.id === p.id))}
      <label>
        <input type="radio" name="style" checked={style.mode === "custom"} onChange={() => onChange({ mode: "custom", accent: own })} />
        Tự chọn
        <input
          type="color"
          aria-label="Màu tự chọn"
          value={own}
          onChange={(e) => {
            setOwn(e.target.value);
            onChange({ mode: "custom", accent: e.target.value });
          }}
        />
      </label>
    </fieldset>
  );
}
