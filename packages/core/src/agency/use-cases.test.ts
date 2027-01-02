import { describe, expect, it } from "vitest";
import { verifyToken } from "../shared-kernel/tokens";
import { PolicyBlockedError, TemplateNotAllowedError } from "../invitation/errors";
import { ValidationError } from "../media/use-cases";
import { AgencyProfile } from "./entities";
import { BrandTokens } from "../invitation/value-objects";
import {
  FixedClock,
  FakeHasher,
  InMemoryAdminUserRepository,
  InMemoryAgencyProfileRepository,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import {
  CreateAdminUser,
  InvalidCredentialsError,
  LoginAdmin,
  SetTemplateVisibility,
  UpdateAgencyProfile,
  WeakPasswordError,
} from "./use-cases";

const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
const SESSION_SECRET = "session-secret";
const makeId = makeSequentialIdFactory();

async function seedUser(email = "admin@example.com", password = "mat-khau-du-manh") {
  const users = new InMemoryAdminUserRepository();
  const hasher = new FakeHasher();
  const create = new CreateAdminUser({ users, hasher, makeId });
  const { id } = await create.execute({ agencyId: "local", email, password });
  return { users, hasher, id, email, password };
}

describe("CreateAdminUser", () => {
  it("hash password trước khi lưu, không lưu plaintext", async () => {
    const { users, password } = await seedUser();
    const saved = await users.findByEmail("admin@example.com");
    expect(saved?.passwordHash).not.toBe(password);
    expect(saved?.passwordHash?.startsWith("fake:")).toBe(true);
    expect(saved?.id).toBeTruthy();
    void clock;
  });

  it("password dưới 8 ký tự → WeakPasswordError", async () => {
    const users = new InMemoryAdminUserRepository();
    const create = new CreateAdminUser({ users, hasher: new FakeHasher(), makeId });
    await expect(create.execute({ agencyId: "local", email: "x@y.z", password: "ngan" })).rejects.toThrow(
      WeakPasswordError,
    );
  });
});

describe("LoginAdmin", () => {
  it("sai password → InvalidCredentialsError", async () => {
    const { users, hasher } = await seedUser();
    const login = new LoginAdmin({ users, hasher, clock, sessionSecret: SESSION_SECRET });
    await expect(login.execute({ email: "admin@example.com", password: "sai-roi" })).rejects.toThrow(
      InvalidCredentialsError,
    );
  });

  it("email không tồn tại → InvalidCredentialsError", async () => {
    const { users, hasher } = await seedUser();
    const login = new LoginAdmin({ users, hasher, clock, sessionSecret: SESSION_SECRET });
    await expect(login.execute({ email: "khac@example.com", password: "mat-khau-du-manh" })).rejects.toThrow(
      InvalidCredentialsError,
    );
  });

  it("đúng email + password → token verify roundtrip (TTL do envelope chặn — xem tokens.test)", async () => {
    const { users, hasher, id } = await seedUser();
    const login = new LoginAdmin({ users, hasher, clock, sessionSecret: SESSION_SECRET });
    const { token } = await login.execute({ email: "ADMIN@example.com", password: "mat-khau-du-manh" });
    const payload = verifyToken<{ sub: string; email: string }>(SESSION_SECRET, token);
    expect(payload?.sub).toBe(id);
    expect(payload?.email).toBe("admin@example.com");
  });
});

const profileOf = (patch: Partial<Parameters<typeof AgencyProfile.from>[0]> = {}) =>
  AgencyProfile.from({
    agencyId: "local",
    name: "Studio Cũ",
    logoKey: "local/thuong-hieu/logo-1.webp",
    brand: BrandTokens.from("#a63d5f", "#221b1e"),
    hiddenTemplates: [],
    domain: "studio.vn",
    ...patch,
  });
const deps = (status: "active" | "lapsed" = "active", templates?: string[]) => ({
  profiles: new InMemoryAgencyProfileRepository(profileOf()),
  license: new StaticLicenseVerifier(status, templates),
  clock,
});

describe("cập nhật thương hiệu", () => {
  it("đổi tên và màu, giữ logo và tên miền", async () => {
    const d = deps();
    await new UpdateAgencyProfile(d).execute({ name: " Studio  Hoa Hồng ", color: "#0F5C63" });
    expect(await d.profiles.get()).toMatchObject({ name: "Studio Hoa Hồng", logoKey: "local/thuong-hieu/logo-1.webp", domain: "studio.vn", brand: { primary: "#0f5c63" } });
  });

  it("lưu thông tin liên hệ đã gọn, không gửi thì giữ nguyên", async () => {
    const d = deps();
    const update = new UpdateAgencyProfile(d);
    await update.execute({ name: "Studio", color: "#0f5c63", contact: { phone: " 0981 234 567 ", zalo: "", address: " 25  Trần Phú, Hải Phòng ", facebook: "facebook.com/anhien" } });
    const saved = { phone: "0981 234 567", zalo: "", address: "25 Trần Phú, Hải Phòng", facebook: "https://facebook.com/anhien" };
    expect((await d.profiles.get()).contact).toEqual(saved);
    await update.execute({ name: "Studio", color: "#0f5c63" });
    expect((await d.profiles.get()).contact).toEqual(saved);
  });

  it("số điện thoại, Zalo hoặc link Facebook sai thì không lưu", async () => {
    const none = { phone: "", zalo: "", address: "", facebook: "" };
    for (const bad of [{ phone: "abc" }, { zalo: "12" }, { address: "x".repeat(201) }, { facebook: "https://facebook.com.xau.vn/a" }, { facebook: "javascript:alert(1)" }]) {
      const d = deps();
      await expect(new UpdateAgencyProfile(d).execute({ name: "Studio", color: "#0f5c63", contact: { ...none, ...bad } })).rejects.toThrow(ValidationError);
      expect((await d.profiles.get()).contact).toEqual(none);
    }
  });

  it("đổi hoặc bỏ logo", async () => {
    const d = deps();
    const update = new UpdateAgencyProfile(d);
    await update.execute({ name: "Studio", color: "#0f5c63", logoKey: "moi.webp" });
    expect((await d.profiles.get()).logoKey).toBe("moi.webp");
    await update.execute({ name: "Studio", color: "#0f5c63", logoKey: null });
    expect((await d.profiles.get()).logoKey).toBeNull();
  });

  it("tên trống, màu sai, màu quá nhạt hoặc site hết hạn đều không lưu", async () => {
    for (const bad of [{ name: " " }, { name: "x".repeat(81) }, { color: "đỏ" }, { color: "#ffd9e3" }]) {
      const d = deps();
      await expect(new UpdateAgencyProfile(d).execute({ name: "Studio", color: "#0f5c63", ...bad })).rejects.toThrow(ValidationError);
      expect((await d.profiles.get()).name).toBe("Studio Cũ");
    }
    await expect(new UpdateAgencyProfile(deps("lapsed")).execute({ name: "Studio", color: "#0f5c63" })).rejects.toThrow(PolicyBlockedError);
  });
});

describe("ẩn mẫu khỏi website", () => {
  it("ẩn rồi hiện lại, ẩn hai lần không nhân đôi", async () => {
    const d = deps();
    const set = new SetTemplateVisibility(d);
    await set.execute({ templateId: "khoi-mau", visible: false });
    await set.execute({ templateId: "khoi-mau", visible: false });
    expect((await d.profiles.get()).hiddenTemplates).toEqual(["khoi-mau"]);
    await set.execute({ templateId: "khoi-mau", visible: true });
    expect((await d.profiles.get()).hiddenTemplates).toEqual([]);
  });
  it("mẫu ngoài gói không ẩn được, hết hạn thì khóa", async () => {
    await expect(new SetTemplateVisibility(deps("active", [])).execute({ templateId: "khoi-mau", visible: false })).rejects.toThrow(TemplateNotAllowedError);
    await expect(new SetTemplateVisibility(deps("lapsed")).execute({ templateId: "khoi-mau", visible: false })).rejects.toThrow(PolicyBlockedError);
  });
});
