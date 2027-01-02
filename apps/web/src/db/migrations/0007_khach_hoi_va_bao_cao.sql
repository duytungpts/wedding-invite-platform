ALTER TABLE "contact_leads" ADD COLUMN "template_id" text;--> statement-breakpoint
ALTER TABLE "contact_leads" ADD COLUMN "source_invitation_id" text;--> statement-breakpoint
ALTER TABLE "contact_leads" ADD COLUMN "consent_text" text;--> statement-breakpoint
ALTER TABLE "contact_leads" ADD COLUMN "consent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "first_published_at" timestamp with time zone;--> statement-breakpoint
UPDATE "invitations" SET "first_published_at" = "published_at" WHERE "published_at" IS NOT NULL;