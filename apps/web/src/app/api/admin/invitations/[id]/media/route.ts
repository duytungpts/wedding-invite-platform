import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  AddInvitationMedia,
  assertAdminWrite,
  NotFoundError,
  PolicyBlockedError,
  QuotaExceededError,
  ValidationError,
} from "@wedding/core";
import { getAdminSession } from "@web/auth/session";
import { getContainer } from "@web/composition";
import { getQuotaBytes } from "@web/adapters/sharp-media-storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const { id } = await context.params;
  const c = getContainer();
  const assets = await c.mediaStore.listByInvitation(id);
  const usedBytes = await c.mediaStore.totalBytes();
  return NextResponse.json({ assets, usedBytes, quotaBytes: getQuotaBytes() });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const { id } = await context.params;
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Dữ liệu upload không hợp lệ" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Thiếu file ảnh" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const c = getContainer();
  const useCase = new AddInvitationMedia({
    store: c.mediaStore,
    invitations: c.invitations,
    license: c.license,
    clock: c.clock,
    makeId: () => crypto.randomUUID(),
    quotaBytes: getQuotaBytes(),
  });

  try {
    const asset = await useCase.execute({
      invitationId: id,
      agencyId: c.agencyId,
      buffer,
      mime: file.type || "application/octet-stream",
    });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    if (err instanceof PolicyBlockedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    if (err instanceof QuotaExceededError) {
      return NextResponse.json(
        {
          error: "Vượt hạn mức dung lượng lưu trữ ảnh. Vui lòng xóa bớt ảnh cũ hoặc nâng gói.",
          usedBytes: err.usedBytes,
          quotaBytes: err.quotaBytes,
        },
        { status: 413 },
      );
    }
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Không xử lý được file ảnh" }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const { id } = await context.params;
  const assetId = new URL(req.url).searchParams.get("assetId");
  if (!assetId) {
    return NextResponse.json({ error: "Thiếu assetId" }, { status: 400 });
  }
  const c = getContainer();
  try {
    await assertAdminWrite(c.license, c.clock);
  } catch (err) {
    if (err instanceof PolicyBlockedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    throw err;
  }
  const deleted = await c.mediaStore.delete(id, assetId);
  if (!deleted) {
    return NextResponse.json({ error: "Không tìm thấy ảnh" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
