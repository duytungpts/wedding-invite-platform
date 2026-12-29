import { describe } from "vitest";

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? "";

/** Contract test chỉ chạy khi có DB thật; thiếu env thì skip (không fail CI không DB). */
export const contractDescribe = TEST_DATABASE_URL ? describe : describe.skip;
