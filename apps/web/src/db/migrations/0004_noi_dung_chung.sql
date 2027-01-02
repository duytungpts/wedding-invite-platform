CREATE TABLE "entitlement_snapshot" (
	"agency_id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"expires_at" timestamp with time zone,
	"verified_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"invitation_id" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"bytes" integer NOT NULL,
	"variants" jsonb NOT NULL,
	"palette" jsonb NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DROP INDEX "guests_invitation_idx";--> statement-breakpoint
ALTER TABLE "guests" ADD COLUMN "link_key" text NOT NULL;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "wedding_date" text NOT NULL;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "draft" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "revision" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "published" jsonb;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "review_token" text;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "review_expires_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "media_assets_invitation_idx" ON "media_assets" USING btree ("invitation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "guests_invitation_key_uq" ON "guests" USING btree ("invitation_id","link_key");--> statement-breakpoint
CREATE UNIQUE INDEX "invitations_review_token_uq" ON "invitations" USING btree ("review_token");