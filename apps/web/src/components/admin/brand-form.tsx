"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AgencyContact } from "@wedding/core";
import { readsOnWhite } from "@wedding/core/client";
import { callApi } from "./api";
import { useToast } from "./toast";

export function BrandForm(initial: { name: string; color: string; logo: string | null; contact: AgencyContact }) {
  const router = useRouter();
  const [logo, setLogo] = useState(initial.logo);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ name?: string; color?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [toastView, toast] = useToast();
  const picker = useRef<HTMLInputElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name")).trim();
    const next = {
      ...(name ? {} : { name: "Nhập tên studio." }),
      ...(readsOnWhite(String(form.get("color"))) ? {} : { color: "Màu này quá nhạt, chữ trên nút sẽ khó đọc. Chọn màu đậm hơn." }),
    };
    setErrors(next);
    if (Object.keys(next).length) return;
    if (file) form.set("logo", file);
    else if (!logo) form.set("removeLogo", "1");
    setBusy(true);
    const r = await callApi("/api/admin/settings", { method: "PUT", body: form });
    setBusy(false);
    if (!r.ok) return setErrors({ form: r.error });
    setFile(null);
    toast("Đã lưu cài đặt.");
    router.refresh();
  }

  function pick(picked: File | undefined) {
    if (!picked) return;
    setFile(picked);
    setLogo(URL.createObjectURL(picked));
  }

  return (
    <form noValidate onSubmit={submit}>
      <section className="sec">
        <div>
          <h2>Thương hiệu</h2>
          <p className="muted small">Hiện trên website và ở cuối mỗi tấm thiệp.</p>
        </div>
        <div>
      <div className="f">
        <label htmlFor="name">Tên studio</label>
        <input id="name" name="name" defaultValue={initial.name} maxLength={80} aria-invalid={!!errors.name} />
        {errors.name && <p className="err">{errors.name}</p>}
      </div>
      <div className="f">
        <span className="lab">Logo, không bắt buộc</span>
        {logo && <img className="logo" src={logo} alt="Logo hiện tại" />}
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => picker.current?.click()}>
            {logo ? "Đổi logo" : "Chọn ảnh logo"}
          </button>
          {logo && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setLogo(null);
                setFile(null);
              }}
            >
              Bỏ logo
            </button>
          )}
        </div>
        <input
          ref={picker}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          data-testid="logo-file"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      <div className="f">
        <label htmlFor="color">Màu chính của website</label>
        <input id="color" name="color" type="color" defaultValue={initial.color} style={{ width: 90, padding: 4 }} aria-invalid={!!errors.color} />
        {errors.color && <p className="err">{errors.color}</p>}
        <p className="hint">Dùng cho nút và liên kết. Màu quá nhạt sẽ khó đọc chữ trắng trên nút.</p>
      </div>
        </div>
      </section>
      <section className="sec">
        <div>
          <h2>Liên hệ</h2>
          <p className="muted small">Hiện ở cuối website và trang Liên hệ. Bỏ trống mục nào thì mục đó không hiện.</p>
        </div>
        <div>
        <div className="two">
          <Line name="phone" label="Số điện thoại" value={initial.contact.phone} placeholder="0981 234 567" type="tel" />
          <Line name="zalo" label="Số Zalo" value={initial.contact.zalo} placeholder="0981 234 567" type="tel" />
        </div>
        <Line name="address" label="Địa chỉ studio" value={initial.contact.address} placeholder="25 Trần Phú, Hải Phòng" />
        <Line name="facebook" label="Trang Facebook" value={initial.contact.facebook} placeholder="facebook.com/tenstudio" />
        </div>
      </section>
      <div className="bar">
        {errors.form && (
          <p className="err" role="alert">
            {errors.form}
          </p>
        )}
        <button className="btn" disabled={busy}>
          Lưu
        </button>
      </div>
      {toastView}
    </form>
  );
}

function Line({ name, label, value, placeholder, type = "text" }: { name: keyof AgencyContact; label: string; value: string; placeholder: string; type?: string }) {
  return (
    <div className="f">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} defaultValue={value} placeholder={placeholder} maxLength={300} />
    </div>
  );
}
