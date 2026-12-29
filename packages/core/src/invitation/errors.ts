export class SlugTakenError extends Error {
  constructor(slug: string) {
    super(`Slug đã tồn tại: ${slug}`);
    this.name = "SlugTakenError";
  }
}

export class NotFoundError extends Error {
  constructor(what = "Không tìm thấy") {
    super(what);
    this.name = "NotFoundError";
  }
}

export class PolicyBlockedError extends Error {
  constructor(message = "Hành động bị chặn do trạng thái license") {
    super(message);
    this.name = "PolicyBlockedError";
  }
}
