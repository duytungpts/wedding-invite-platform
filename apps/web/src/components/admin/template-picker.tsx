import type { TemplateChoice } from "@web/lib/templates";

export function TemplatePicker({ templates, value, onChange }: { templates: TemplateChoice[]; value: string; onChange: (id: string) => void }) {
  return (
    <fieldset className="tpl mini">
      <legend>Mẫu thiệp</legend>
      {templates.map((t) => (
        <label key={t.id}>
          <input type="radio" name="template" value={t.id} checked={t.id === value} onChange={() => onChange(t.id)} />
          <span className="pic">
            <img src={`/templates/${t.id}.jpg`} alt="" />
          </span>
          {t.name}
        </label>
      ))}
    </fieldset>
  );
}
