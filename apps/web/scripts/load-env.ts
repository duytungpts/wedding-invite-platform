import { readFileSync } from "node:fs";

/** Nạp apps/web/.env.local cho các lệnh chạy bằng tsx. Biến đã có sẵn thì giữ nguyên. */
export function loadEnvLocal(): void {
  let text: string;
  try {
    text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  } catch {
    return;
  }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && process.env[match[1]!] === undefined) process.env[match[1]!] = match[2]!;
  }
}
