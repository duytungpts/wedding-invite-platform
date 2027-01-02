ALTER TABLE "agency_profile" ADD COLUMN "hidden_templates" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "entitlement_snapshot" ADD COLUMN "plan" text;--> statement-breakpoint
ALTER TABLE "entitlement_snapshot" ADD COLUMN "quota_gb" integer;--> statement-breakpoint
ALTER TABLE "entitlement_snapshot" ADD COLUMN "templates" text[] DEFAULT '{}'::text[] NOT NULL;