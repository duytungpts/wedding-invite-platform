// Ports nền dùng chung — được inject từ composition root (apps/web) hoặc test doubles.
export interface Clock {
  now(): Date;
}

export type IdFactory = () => string;

export interface Hasher {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
}
