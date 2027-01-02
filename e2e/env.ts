import path from "node:path";

/** Môi trường riêng của bài kiểm tra: cơ sở dữ liệu, thư mục ảnh và tài khoản không dính dữ liệu thử hằng ngày. */
export const WEB = path.resolve(__dirname, "../apps/web");
export const PORT = 3200;
export const OPS_PORT = 3201;
export const CENTRAL_PORT = 8788;
export const CENTRAL_DB = path.resolve(__dirname, "../apps/license-worker/.data/e2e.sqlite");
export const OPS_TOKEN = "ma-quan-tri-chi-de-kiem-tra";
export const CENTRAL_TOKEN = "ma-trung-tam-chi-de-kiem-tra";
export const ADMIN = { email: "e2e@example.com", password: "mat-khau-chi-de-kiem-tra" };
export const PHOTOS = path.resolve(__dirname, "../docs/UI-UX/assets/common");
export const env = {
  ...process.env,
  DATABASE_URL: "postgres://wedding:wedding@localhost:5433/wedding_e2e",
  MEDIA_DIR: path.join(WEB, ".media-e2e"),
  AGENCY_ID: "agency-e2e",
  LICENSE_WORKER_URL: `http://127.0.0.1:${CENTRAL_PORT}`,
  LICENSE_KEY: "lic_e2e",
  LICENSE_REFRESH_SECONDS: "1",
  TOKEN_SECRET: "khoa-chi-dung-cho-kiem-tra-toan-luong-1",
  SESSION_SECRET: "khoa-chi-dung-cho-kiem-tra-toan-luong-2",
  ADMIN_EMAIL: ADMIN.email,
  ADMIN_PASSWORD: ADMIN.password,
} as Record<string, string>;

export const opsEnv = {
  ...process.env,
  CENTRAL_URL: env.LICENSE_WORKER_URL,
  CENTRAL_ADMIN_TOKEN: CENTRAL_TOKEN,
  OPS_ADMIN_TOKEN: OPS_TOKEN,
  SITE_PROTOCOL: "http",
} as Record<string, string>;
