// Value objects của bounded context "invitation" — invariant kiểm trong constructor/static factory.

export class InvalidSlugError extends Error {
  constructor(message = "Slug không hợp lệ") {
    super(message);
    this.name = "InvalidSlugError";
  }
}

export class InvalidDateError extends Error {
  constructor(message = "Ngày không hợp lệ") {
    super(message);
    this.name = "InvalidDateError";
  }
}

export class InvalidEventError extends Error {
  constructor(message = "Thông tin lễ không hợp lệ") {
    super(message);
    this.name = "InvalidEventError";
  }
}

export class InvalidBrandError extends Error {
  constructor(message = "Màu thương hiệu phải là hex 6 chữ số (#rrggbb)") {
    super(message);
    this.name = "InvalidBrandError";
  }
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function stripVietnameseDiacritics(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export class Slug {
  private constructor(private readonly value: string) {}

  static slugify(raw: string): string {
    const cleaned = stripVietnameseDiacritics(raw)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned;
  }

  static from(raw: string): Slug {
    const slug = Slug.slugify(raw);
    if (slug.length === 0) {
      throw new InvalidSlugError(`Không tạo được slug từ: "${raw}"`);
    }
    return new Slug(slug);
  }

  toString(): string {
    return this.value;
  }
}

export class WeddingDate {
  private constructor(private readonly iso: string) {}

  static from(iso: string): WeddingDate {
    if (!ISO_DATE_RE.test(iso)) {
      throw new InvalidDateError(`Ngày phải có dạng YYYY-MM-DD: "${iso}"`);
    }
    const parsed = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) {
      throw new InvalidDateError(`Ngày không tồn tại: "${iso}"`);
    }
    return new WeddingDate(iso);
  }

  toDate(): Date {
    return new Date(`${this.iso}T00:00:00Z`);
  }

  valueOf(): string {
    return this.iso;
  }
}

export class EventInfo {
  private constructor(public readonly fields: { label: string; datetime: Date; location: string }) {}

  static from(label: string, iso: string, location: string): EventInfo {
    if (label.trim().length === 0) {
      throw new InvalidEventError("Tên lễ không được rỗng");
    }
    const datetime = new Date(iso);
    if (Number.isNaN(datetime.getTime())) {
      throw new InvalidEventError(`Thời gian lễ không hợp lệ: "${iso}"`);
    }
    if (location.trim().length === 0) {
      throw new InvalidEventError("Địa điểm lễ không được rỗng");
    }
    return new EventInfo({ label: label.trim(), datetime, location: location.trim() });
  }

  isComplete(): boolean {
    return (
      this.fields.label.length > 0 &&
      !Number.isNaN(this.fields.datetime.getTime()) &&
      this.fields.location.length > 0
    );
  }
}

export class BrandTokens {
  private constructor(
    public readonly primary: string,
    public readonly secondary: string,
  ) {}

  static from(primary: string, secondary: string): BrandTokens {
    if (!HEX_COLOR_RE.test(primary) || !HEX_COLOR_RE.test(secondary)) {
      throw new InvalidBrandError();
    }
    return new BrandTokens(primary, secondary);
  }
}
