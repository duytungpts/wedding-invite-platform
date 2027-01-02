import postgres from "postgres";

// Kiểm chứng schema: đếm bảng trong DB public, kỳ vọng đủ các bảng của site đại lý.
const url = process.env.DATABASE_URL ?? "postgres://wedding:wedding@localhost:5433/wedding";
const EXPECTED = [
  "agency_profile",
  "admin_users",
  "invitations",
  "guests",
  "guest_responses",
  "view_events",
  "invitation_summary",
  "site_pages",
  "contact_leads",
  "media_assets",
  "entitlement_snapshot",
];

const sql = postgres(url, { prepare: false });
const rows = await sql`
  select table_name from information_schema.tables
  where table_schema = 'public' and table_type = 'BASE TABLE'
`;
await sql.end();
const names = rows.map((r) => r.table_name as string).sort();
const missing = EXPECTED.filter((t) => !names.includes(t));
if (missing.length > 0) {
  console.error("THIẾU BẢNG:", missing.join(", "));
  console.error("Có:", names.join(", "));
  process.exit(1);
}
console.log(`OK — đủ ${EXPECTED.length} bảng:`, names.join(", "));
