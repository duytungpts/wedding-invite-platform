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
  save(profile: AgencyProfile): Promise<void>;
}
