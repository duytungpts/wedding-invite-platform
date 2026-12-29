import { hash, verify } from "@node-rs/argon2";
import type { Hasher } from "@wedding/core";

export class ArgonHasher implements Hasher {
  async hash(plain: string): Promise<string> {
    return hash(plain);
  }

  async verify(plain: string, hashed: string): Promise<boolean> {
    return verify(hashed, plain);
  }
}
