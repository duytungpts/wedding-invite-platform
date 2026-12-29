import type { AgencyId } from "../shared-kernel/ids";
import { signToken } from "../shared-kernel/tokens";
import type { Clock, Hasher, IdFactory } from "../shared/ports";
import type { AdminUserRepository } from "./ports";

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Email hoặc mật khẩu không đúng");
    this.name = "InvalidCredentialsError";
  }
}

export class WeakPasswordError extends Error {
  constructor() {
    super("Mật khẩu phải có ít nhất 8 ký tự");
    this.name = "WeakPasswordError";
  }
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class CreateAdminUser {
  constructor(private readonly deps: { users: AdminUserRepository; hasher: Hasher; makeId: IdFactory }) {}

  async execute(input: { agencyId: AgencyId; email: string; password: string }): Promise<{ id: string }> {
    if (input.password.length < 8) {
      throw new WeakPasswordError();
    }
    const id = this.deps.makeId();
    const passwordHash = await this.deps.hasher.hash(input.password);
    await this.deps.users.save({ id, email: input.email.toLowerCase(), passwordHash });
    return { id };
  }
}

export class LoginAdmin {
  constructor(
    private readonly deps: { users: AdminUserRepository; hasher: Hasher; clock: Clock; sessionSecret: string },
  ) {}

  async execute(input: { email: string; password: string }): Promise<{ token: string }> {
    const user = await this.deps.users.findByEmail(input.email);
    if (!user) {
      throw new InvalidCredentialsError();
    }
    const ok = await this.deps.hasher.verify(input.password, user.passwordHash);
    if (!ok) {
      throw new InvalidCredentialsError();
    }
    const token = signToken(this.deps.sessionSecret, { sub: user.id, email: user.email }, SESSION_TTL_MS);
    return { token };
  }
}
