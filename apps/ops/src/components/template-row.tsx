"use client";

import { useState } from "react";
import { PLAN_NAMES, PLANS, type Collection, type Right, type Template, type TemplateState } from "@wedding/license-worker/types";
import { changeTemplate } from "@ops/app/actions";
import { ActionForm } from "./action-form";

const STATES: Record<TemplateState, string> = { draft: "Nháp", on_sale: "Đang bán", stopped: "Ngừng bán" };
const RIGHTS: readonly Right[] = [...PLANS, "retail"];

export function TemplateRow({ template: t, collections }: { template: Template; collections: Collection[] }) {
  const [required, setRequired] = useState(t.required);
  const sold = t.state !== "draft";
  return (
    <li data-mau={t.id}>
      <img src={`/templates/${t.id}.jpg`} alt="" width={84} height={112} />
      <ActionForm action={changeTemplate.bind(null, t.id)}>
        <div className="ten-mau">
          <b>{t.name}</b>
          <span className={`tag ${t.state === "on_sale" ? "ok" : t.state === "stopped" ? "x" : ""}`}>{STATES[t.state]}</span>
        </div>
        <div className="o-mau">
          <div>
            <span className="lab">Quyền dùng</span>
            <select name="required" value={required} onChange={(e) => setRequired(e.target.value as Right)} aria-label={`Quyền dùng của ${t.name}`}>
              {RIGHTS.map((r, i) => (
                <option key={r} value={r} disabled={sold && i > RIGHTS.indexOf(t.required)}>
                  {r === "retail" ? "Bán lẻ" : `Gói ${PLAN_NAMES[r]}`}
                </option>
              ))}
            </select>
          </div>
          {required === "retail" && (
            <div>
              <span className="lab">Giá bán lẻ, đồng</span>
              <input name="price" inputMode="numeric" defaultValue={t.price?.toLocaleString("vi-VN") ?? ""} placeholder="400.000" aria-label={`Giá của ${t.name}, đồng`} />
            </div>
          )}
          <div>
            <span className="lab">Trạng thái</span>
            <select name="state" defaultValue={t.state} aria-label={`Trạng thái của ${t.name}`}>
              {Object.entries(STATES).map(([key, label]) => (
                <option key={key} value={key} disabled={key === "draft" && sold}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          {collections.length > 0 && (
            <div className="bst">
              <span className="lab">Bộ sưu tập</span>
              <div className="row">
                {collections.map((c) => (
                  <label className="cb" key={c.id}>
                    <input type="checkbox" name="collections" value={c.id} defaultChecked={t.collections.includes(c.id)} />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>
          )}
          <button className="btn o" aria-label={`Lưu ${t.name}`}>
            Lưu
          </button>
        </div>
      </ActionForm>
    </li>
  );
}
