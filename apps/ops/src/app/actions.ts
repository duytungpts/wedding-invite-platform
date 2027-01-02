"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { PLAN_NAMES, type Agency, type Plan, type PurchaseRequest, type Template } from "@wedding/license-worker/types";
import { isOpsAuthenticated, OPS_SESSION_COOKIE, signOpsSession, verifyOpsPassword } from "@ops/lib/auth";
import { readMoney, viDate } from "@ops/lib/agency";
import { central, CentralError } from "@ops/lib/central";
import { checkSite, type SiteCheck } from "@ops/lib/check-site";

export interface ActionState {
  done?: string;
  error?: string;
  /** true khi bấm lại y nguyên có thể được. */
  retry?: boolean;
  checks?: SiteCheck[];
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

async function run(work: () => Promise<ActionState>): Promise<ActionState> {
  if (!(await isOpsAuthenticated())) redirect("/login");
  try {
    const state = await work();
    revalidatePath("/", "layout");
    return state;
  } catch (err) {
    if (err instanceof CentralError) return { error: err.message, retry: err.retry };
    throw err;
  }
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  if (!verifyOpsPassword(text(form, "token"))) return { error: text(form, "token") ? "Mã quản trị chưa đúng." : "Nhập mã quản trị." };
  (await cookies()).set(OPS_SESSION_COOKIE, signOpsSession(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/");
}

export async function logout(): Promise<void> {
  (await cookies()).delete(OPS_SESSION_COOKIE);
  redirect("/login");
}

export async function createAgency(_: ActionState, form: FormData): Promise<ActionState> {
  let id = "";
  const state = await run(async () => {
    const body = { name: text(form, "name"), domain: text(form, "domain"), email: text(form, "email"), plan: text(form, "plan") };
    id = (await central<Agency>("POST", "agencies", body)).id;
    return {};
  });
  if (id) redirect(`/agencies/${id}`);
  return state;
}

const act = (id: string, action: string, body: unknown = {}) => central<Agency>("POST", `agencies/${encodeURIComponent(id)}/${action}`, body);

export const changePlan = async (id: string, _: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    const wanted = text(form, "plan") as Plan;
    const a = await act(id, "plan", { plan: wanted });
    if (a.nextPlan) return { done: `Sẽ chuyển xuống ${PLAN_NAMES[a.nextPlan]} khi gia hạn.` };
    return { done: `Gói hiện tại là ${PLAN_NAMES[a.plan]}. Site đại lý đổi mẫu trong 5 phút.` };
  });

export const renew = async (id: string, expiresOn: string, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => ({ done: `Đã gia hạn đến ${viDate((await act(id, "renew", { expiresOn })).expiresOn)}.` }));

export const setBlocked = async (id: string, blocked: boolean, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    await act(id, "block", { blocked });
    return { done: blocked ? "Đã khóa. Trong 5 phút đại lý không sửa được nữa, thiệp đã gửi vẫn mở được." : "Đã mở lại. Site dùng được trong 5 phút." };
  });

export const verifySite = async (id: string, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => ({ checks: await checkSite(await central<Agency>("GET", `agencies/${encodeURIComponent(id)}`)) }));

export const markReady = async (id: string, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    const checks = await checkSite(await central<Agency>("GET", `agencies/${encodeURIComponent(id)}`));
    if (checks.some((c) => !c.ok)) return { checks, error: "Site chưa sẵn sàng nên chưa đánh dấu bàn giao." };
    await act(id, "ready");
    return { done: "Đã bàn giao site." };
  });

export const changeTemplate = async (id: string, _: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    const t = await central<Template>("PATCH", `templates/${encodeURIComponent(id)}`, {
      required: text(form, "required"),
      state: text(form, "state"),
      price: readMoney(text(form, "price")),
      collections: form.getAll("collections").map(Number),
    });
    return { done: `Đã lưu mẫu ${t.name}.` };
  });

export const saveCollection = async (id: number | null, _: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    await central(id === null ? "POST" : "PATCH", id === null ? "collections" : `collections/${id}`, { name: text(form, "name") });
    return { done: id === null ? "Đã thêm bộ sưu tập." : "Đã đổi tên." };
  });

export const moveCollectionUp = async (id: number, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    await central("PATCH", `collections/${id}`, { up: true });
    return {};
  });

export const removeCollection = async (id: number, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    await central("DELETE", `collections/${id}`);
    return {};
  });

export const giveTemplate = async (id: string, _: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    await act(id, "give", { templateId: text(form, "template") });
    return { done: "Đã tặng mẫu. Mẫu mở trên site đại lý trong 5 phút." };
  });

export const revokeTemplate = async (id: string, templateId: string, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    await act(id, "revoke", { templateId });
    return { done: "Đã thu hồi mẫu." };
  });

export const approveOrder = async (id: number, _state: ActionState, _form: FormData): Promise<ActionState> =>
  run(async () => {
    const o = await central<PurchaseRequest>("POST", `orders/${id}/approve`, {});
    return { done: `Đã duyệt ${o.code}. Mẫu mở trên site đại lý trong 5 phút.` };
  });

export const rejectOrder = async (id: number, _: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    const o = await central<PurchaseRequest>("POST", `orders/${id}/reject`, { reason: text(form, "reason") });
    return { done: `Đã từ chối ${o.code}.` };
  });

export const saveAccount = async (_: ActionState, form: FormData): Promise<ActionState> =>
  run(async () => {
    await central("PATCH", "account", { bank: text(form, "bank"), number: text(form, "number"), holder: text(form, "holder") });
    return { done: "Đã lưu. Đại lý thấy tài khoản này khi mua mẫu." };
  });
