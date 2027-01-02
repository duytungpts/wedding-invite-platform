import { readsOnWhite } from "../card/color";
import type { AgencyId } from "../shared-kernel/ids";
import { signToken } from "../shared-kernel/tokens";
import type { Clock, Hasher, IdFactory } from "../shared/ports";
import { assertAdminWrite, assertTemplateAllowed } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import { BrandTokens } from "../invitation/value-objects";
import { ValidationError } from "../media/use-cases";
import { isPhone } from "../site/lead";
import type { AgencyContact } from "./entities";
import type { AdminUserRepository, AgencyProfileRepository } from "./ports";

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

interface ProfileDeps {
  profiles: AgencyProfileRepository;
  license: LicenseVerifier;
  clock: Clock;
}

function cleanContact(raw: AgencyContact): AgencyContact {
  const line = (v: string) => v.normalize("NFC").trim().replace(/\s+/g, " ");
  const [phone, zalo, address] = [line(raw.phone), line(raw.zalo), line(raw.address)];
  if (phone && !isPhone(phone)) throw new ValidationError("Số điện thoại chưa đúng. Ví dụ 0981 234 567.");
  if (zalo && !isPhone(zalo)) throw new ValidationError("Số Zalo chưa đúng. Ví dụ 0981 234 567.");
  if (address.length > 200) throw new ValidationError("Địa chỉ tối đa 200 ký tự.");
  return { phone, zalo, address, facebook: cleanFacebook(line(raw.facebook)) };
}

function cleanFacebook(text: string): string {
  if (!text) return "";
  const full = /^[a-z]+:/i.test(text) ? text : `https://${text}`;
  const url = URL.canParse(full) ? new URL(full) : null;
  const known = url && url.protocol === "https:" && /^(www\.|m\.)?(facebook\.com|fb\.com)$/.test(url.hostname) && url.pathname.length > 1;
  if (!known || url.href.length > 300) throw new ValidationError("Link Facebook chưa đúng. Ví dụ facebook.com/tenstudio.");
  return url.href;
}

export class UpdateAgencyProfile {
  constructor(private readonly deps: ProfileDeps) {}

  /** logoKey: bỏ trống thì giữ logo cũ, null thì bỏ logo. */
  async execute(input: { name: string; color: string; logoKey?: string | null; contact?: AgencyContact }): Promise<void> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const name = input.name.normalize("NFC").trim().replace(/\s+/g, " ");
    if (!name || name.length > 80) throw new ValidationError("Nhập tên studio, tối đa 80 ký tự.");
    const color = input.color.trim().toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(color)) throw new ValidationError("Màu chưa đúng. Chọn lại màu.");
    if (!readsOnWhite(color)) throw new ValidationError("Màu này quá nhạt, chữ trên nút sẽ khó đọc. Chọn màu đậm hơn.");
    const contact = input.contact && cleanContact(input.contact);
    const profile = await this.deps.profiles.get();
    profile.name = name;
    if (contact) profile.contact = contact;
    profile.brand = BrandTokens.from(color, profile.brand.secondary);
    if (input.logoKey !== undefined) profile.logoKey = input.logoKey;
    await this.deps.profiles.save(profile);
  }
}

export class SetTemplateVisibility {
  constructor(private readonly deps: ProfileDeps) {}

  async execute(input: { templateId: string; visible: boolean }): Promise<void> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    await assertTemplateAllowed(this.deps.license, input.templateId);
    await this.deps.profiles.setTemplateHidden(input.templateId, !input.visible);
  }
}
