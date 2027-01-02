import { NextResponse } from "next/server";
import {
  ContentError,
  IncompleteInvitationError,
  LeadRateLimitError,
  MediaInUseError,
  NotFoundError,
  PolicyBlockedError,
  QuotaExceededError,
  RateLimitError,
  StaleDraftError,
  TemplateNotAllowedError,
  UnknownTemplateError,
  ValidationError,
} from "@wedding/core";
import { StoreError } from "@web/adapters/template-store";
import { getAdminSession } from "@web/auth/session";
import { getContainer, type Container } from "@web/composition";

function statusOf(err: unknown): number | null {
  if (err instanceof StoreError) return err.status;
  if (err instanceof NotFoundError) return 404;
  if (err instanceof PolicyBlockedError || err instanceof TemplateNotAllowedError) return 403;
  if (err instanceof RateLimitError || err instanceof LeadRateLimitError) return 429;
  if (err instanceof StaleDraftError || err instanceof MediaInUseError) return 409;
  if (err instanceof QuotaExceededError) return 413;
  if (err instanceof IncompleteInvitationError) return 422;
  if (err instanceof ContentError || err instanceof ValidationError || err instanceof UnknownTemplateError) return 400;
  return null;
}

/** Đổi lỗi nghiệp vụ thành câu trả lời cho trình duyệt. Lỗi lạ thì ném tiếp để vào nhật ký. */
export function failure(err: unknown): NextResponse {
  const status = statusOf(err);
  if (status === null) throw err;
  if (err instanceof QuotaExceededError) {
    return NextResponse.json({ error: "Kho ảnh đã đầy. Bỏ bớt ảnh ở các thiệp cũ hoặc nâng gói." }, { status });
  }
  if (err instanceof ContentError) {
    console.error("[noi-dung-thiep]", err.message);
    return NextResponse.json({ error: "Có ô nhập chưa đúng hoặc quá dài nên chưa lưu được." }, { status });
  }
  return NextResponse.json(
    { error: (err as Error).message, ...(err instanceof IncompleteInvitationError ? { problems: err.problems } : {}) },
    { status },
  );
}

// Đường dẫn không có [id] thì id là chuỗi rỗng
type AdminContext = { params: Promise<{ id?: string } | undefined> };

/** Cửa vào chung của API quản trị: chưa đăng nhập thì không làm gì. */
export function adminRoute(handler: (req: Request, id: string, c: Container) => Promise<unknown>) {
  return async (req: Request, context: AdminContext): Promise<NextResponse> => {
    if (!(await getAdminSession())) {
      return NextResponse.json({ error: "Phiên đăng nhập đã hết. Đăng nhập lại để tiếp tục." }, { status: 401 });
    }
    try {
      return NextResponse.json((await handler(req, (await context.params)?.id ?? "", getContainer())) ?? { ok: true });
    } catch (err) {
      return failure(err);
    }
  };
}
