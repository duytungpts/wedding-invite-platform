-- Trước đợt 1 chỉ có thiệp demo, chưa có khách thật, nên không chuyển dữ liệu từ cấu trúc cũ.
TRUNCATE TABLE "guest_responses", "guests", "view_events", "invitation_summary", "invitations";--> statement-breakpoint
ALTER TABLE "couples" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "licenses" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "couples" CASCADE;--> statement-breakpoint
DROP TABLE "licenses" CASCADE;--> statement-breakpoint
DROP INDEX "invitations_couple_idx";--> statement-breakpoint
ALTER TABLE "guests" DROP COLUMN "link_token_hash";--> statement-breakpoint
ALTER TABLE "invitations" DROP COLUMN "couple_id";--> statement-breakpoint
ALTER TABLE "invitations" DROP COLUMN "config";--> statement-breakpoint
ALTER TABLE "invitations" DROP COLUMN "status";