import type { Clock } from "./ports";

export interface RateLimiter {
  allow(key: string, limit: number, windowMs: number): Promise<boolean>;
  /** Đã chạm giới hạn chưa, không tính thêm lượt. */
  exhausted(key: string, limit: number, windowMs: number): Promise<boolean>;
}

// Rate limiter sliding-window in-process — implementation M1 (singleton theo process).
// M2 có thể thay bằng Postgres-based nếu chạy nhiều instance mà vẫn cần shared limit.
export class InMemoryRateLimiter implements RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(private readonly clock: Clock) {}

  async allow(key: string, limit: number, windowMs: number): Promise<boolean> {
    const now = this.clock.now().getTime();
    const windowStart = now - windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t >= windowStart);
    if (recent.length >= limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }

  async exhausted(key: string, limit: number, windowMs: number): Promise<boolean> {
    const windowStart = this.clock.now().getTime() - windowMs;
    return (this.hits.get(key) ?? []).filter((t) => t >= windowStart).length >= limit;
  }
}
