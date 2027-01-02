import { getContainer } from "@web/composition";
import "../../globals.css";
import "../admin.css";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const { name } = await getContainer().agencyProfile.get();
  return (
    <main className="login adm">
      <LoginForm studio={name} />
      <div className="login-anh" aria-hidden="true">
        {["khoi-mau", "thu-son", "xep-lop"].map((id) => (
          <img key={id} src={`/templates/${id}-dai.webp`} alt="" />
        ))}
      </div>
    </main>
  );
}
