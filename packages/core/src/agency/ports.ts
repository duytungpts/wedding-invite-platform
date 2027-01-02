import type { AgencyProfile } from "./entities";

export interface AdminUserRecord {
  id: string;
  email: string;
  passwordHash: string;
}

export interface AdminUserRepository {
  findByEmail(email: string): Promise<AdminUserRecord | null>;
  save(user: AdminUserRecord): Promise<void>;
}

export interface AgencyProfileRepository {
  get(): Promise<AgencyProfile>;
  /** Không đụng tới danh sách mẫu ẩn, vì danh sách đó đổi riêng từng mẫu. */
  save(profile: AgencyProfile): Promise<void>;
  setTemplateHidden(templateId: string, hidden: boolean): Promise<void>;
}
