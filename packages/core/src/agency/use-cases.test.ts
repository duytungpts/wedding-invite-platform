import { describe, expect, it } from "vitest";
import { verifyToken } from "../shared-kernel/tokens";
import { FixedClock, FakeHasher, InMemoryAdminUserRepository, makeSequentialIdFactory } from "../testing/in-memory";
import { CreateAdminUser, InvalidCredentialsError, LoginAdmin, WeakPasswordError } from "./use-cases";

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
