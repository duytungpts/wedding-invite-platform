import { ActionForm } from "@ops/components/action-form";
import { login } from "../actions";

const COVERS = ["thu-son", "song-hanh", "cham", "xep-lop", "khoi-mau", "mot-net"];

export default function LoginPage() {
  return (
    <main className="vao">
      <div>
        <h1>Site chính</h1>
        <p className="muted" style={{ margin: "6px 0 28px" }}>
          Quản lý đại lý, gói, mẫu thiệp và đơn mua.
        </p>
        <ActionForm action={login}>
          <div className="f">
            <label htmlFor="token">Mã quản trị</label>
            <input id="token" name="token" type="password" autoComplete="current-password" />
          </div>
          <button className="btn" style={{ width: "100%" }}>
            Đăng nhập
          </button>
        </ActionForm>
      </div>
      <div className="vao-anh" aria-hidden="true">
        {COVERS.map((id) => (
          <img key={id} src={`/templates/${id}.jpg`} alt="" />
        ))}
      </div>
    </main>
  );
}
