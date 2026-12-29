import { describe, expect, it } from "vitest";
import { verifyToken } from "../shared-kernel/tokens";
import { PolicyBlockedError } from "../invitation/errors";
import { AgencyProfile, UnknownTemplateError } from "./entities";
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

describe("UpdateAgencyProfile", () => {
  const initialProfile = AgencyProfile.from({
    agencyId: "local",
    name: "Studio Cũ",
    logoKey: null,
    brand: BrandTokens.from("#a63d5f", "#221b1e"),
    enabledTemplates: ["classic"],
    domain: null,
  });

  it("cập nhật tên, màu thương hiệu, domain và bật mẫu hợp lệ", async () => {
    const profiles = new InMemoryAgencyProfileRepository(initialProfile);
    const uc = new UpdateAgencyProfile({
      profiles,
      license: new StaticLicenseVerifier("active"),
      clock,
    });
    const updated = await uc.execute({
      agencyId: "local",
      name: "Studio Hoa Hồng",
      primaryColor: "#a63d5f",
      secondaryColor: "#221b1e",
      enabledTemplates: ["classic", "royal", "classic"],
      domain: "hoahong.thiepcuoi.vn",
    });
    expect(updated.name).toBe("Studio Hoa Hồng");
    expect(updated.enabledTemplates).toEqual(["classic", "royal"]);
    expect(updated.domain).toBe("hoahong.thiepcuoi.vn");
  });

  it("template không tồn tại → UnknownTemplateError", async () => {
    const profiles = new InMemoryAgencyProfileRepository(initialProfile);
    const uc = new UpdateAgencyProfile({
      profiles,
      license: new StaticLicenseVerifier("active"),
      clock,
    });
    await expect(
      uc.execute({
        agencyId: "local",
        name: "Studio",
        primaryColor: "#a63d5f",
        secondaryColor: "#221b1e",
        enabledTemplates: ["khong-co"],
        domain: null,
      }),
    ).rejects.toThrow(UnknownTemplateError);
  });

  it("lapsed → PolicyBlockedError", async () => {
    const profiles = new InMemoryAgencyProfileRepository(initialProfile);
    const uc = new UpdateAgencyProfile({
      profiles,
      license: new StaticLicenseVerifier("lapsed"),
      clock,
    });
    await expect(
      uc.execute({
        agencyId: "local",
        name: "Studio",
        primaryColor: "#a63d5f",
        secondaryColor: "#221b1e",
        enabledTemplates: ["classic"],
        domain: null,
      }),
    ).rejects.toThrow(PolicyBlockedError);
  });
});
