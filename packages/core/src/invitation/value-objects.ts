// Value objects của bounded context "invitation" — invariant kiểm trong constructor/static factory.

export class InvalidSlugError extends Error {
  constructor(message = "Slug không hợp lệ") {
    super(message);
    this.name = "InvalidSlugError";
  }
}

export class InvalidBrandError extends Error {
  constructor(message = "Màu thương hiệu phải là hex 6 chữ số (#rrggbb)") {
    super(message);
    this.name = "InvalidBrandError";
  }
}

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
