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

export class TemplateNotAllowedError extends Error {
  constructor() {
    super("Gói của bạn chưa có mẫu này. Chọn mẫu khác hoặc liên hệ nền tảng để nâng gói.");
    this.name = "TemplateNotAllowedError";
  }
}

export class StaleDraftError extends Error {
  constructor() {
    super("Thiệp vừa được người khác sửa. Tải lại trang để lấy bản mới nhất.");
    this.name = "StaleDraftError";
  }
}
