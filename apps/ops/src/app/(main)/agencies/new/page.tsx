import Link from "next/link";
import { GIFTS_PER_YEAR, PLAN_NAMES, PLANS, QUOTA_GB } from "@wedding/license-worker/types";
import { ActionForm } from "@ops/components/action-form";
import { createAgency } from "../../../actions";

export default function NewAgencyPage() {
  return (
    <>
      <Link className="link" href="/">
        Về danh sách
      </Link>
      <h1 style={{ marginBottom: 22 }}>Thêm đại lý</h1>
      <div className="hai rong">
      <ActionForm action={createAgency}>
        <div className="f">
          <label htmlFor="name">Tên đại lý</label>
          <input id="name" name="name" maxLength={80} />
        </div>
        <div className="f">
          <label htmlFor="domain">Tên miền</label>
          <input id="domain" name="domain" placeholder="tenstudio.vn" autoCapitalize="off" spellCheck={false} />
        </div>
        <div className="f">
          <label htmlFor="email">Email quản trị của đại lý</label>
          <input id="email" name="email" type="email" />
        </div>
        <div className="f">
          <label htmlFor="plan">Gói</label>
          <select id="plan" name="plan">
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {PLAN_NAMES[p]}
              </option>
            ))}
          </select>
        </div>
        <button className="btn">Tạo hồ sơ</button>
      </ActionForm>
      <div>
        <h2>Mỗi gói có gì</h2>
        <table>
          <thead>
            <tr>
              <th>Gói</th>
              <th>Dung lượng ảnh</th>
              <th>Mẫu tự chọn mỗi năm</th>
            </tr>
          </thead>
          <tbody>
            {PLANS.map((p) => (
              <tr key={p}>
                <td>{PLAN_NAMES[p]}</td>
                <td>{QUOTA_GB[p]} GB</td>
                <td>{GIFTS_PER_YEAR[p] || "Không có"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted small" style={{ marginTop: 14 }}>
          Gói cao dùng được mọi mẫu của gói thấp hơn. Mẫu tự chọn là mẫu bán lẻ đại lý được lấy miễn phí. Tạo hồ sơ xong, trang của đại lý sẽ hướng dẫn từng bước dựng site.
        </p>
      </div>
      </div>
    </>
  );
}
