CREATE TABLE "admin_users" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agency_profile" (
	"agency_id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"logo_key" text,
	"brand_primary" text NOT NULL,
	"brand_secondary" text NOT NULL,
	"enabled_templates" text[] DEFAULT '{}'::text[] NOT NULL,
	"domain" text
);
--> statement-breakpoint
CREATE TABLE "couples" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"bride_name" text NOT NULL,
	"groom_name" text NOT NULL,
	"wedding_date" text NOT NULL,
	"contact" text
);
--> statement-breakpoint
CREATE TABLE "guest_responses" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"invitation_id" text NOT NULL,
	"guest_id" text,
	"type" text NOT NULL,
	"attending" boolean,
	"party_size" integer DEFAULT 0 NOT NULL,
	"sender_name" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"approved" boolean DEFAULT false NOT NULL,
	"ip_hash" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"invitation_id" text NOT NULL,
	"display_name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"link_token_hash" text,
	"first_opened_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "invitation_summary" (
	"invitation_id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"rsvp_yes" integer DEFAULT 0 NOT NULL,
	"rsvp_no" integer DEFAULT 0 NOT NULL,
	"wishes" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" text PRIMARY KEY NOT NULL,
	"agency_id" text NOT NULL,
	"couple_id" text NOT NULL,
	"slug" text NOT NULL,
	"template_id" text NOT NULL,
	"config" jsonb NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "licenses" (
	"agency_id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"plan" text NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_pages" (
	"agency_id" text NOT NULL,
	"page_key" text NOT NULL,
	"content" jsonb NOT NULL,
	CONSTRAINT "site_pages_agency_id_page_key_pk" PRIMARY KEY("agency_id","page_key")
);
--> statement-breakpoint
CREATE TABLE "view_events" (
	"agency_id" text NOT NULL,
	"invitation_id" text NOT NULL,
	"day" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "view_events_agency_id_invitation_id_day_pk" PRIMARY KEY("agency_id","invitation_id","day")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "admin_users_agency_email_uq" ON "admin_users" USING btree ("agency_id","email");--> statement-breakpoint
CREATE INDEX "guest_responses_invitation_idx" ON "guest_responses" USING btree ("invitation_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "guest_responses_guest_rsvp_uq" ON "guest_responses" USING btree ("invitation_id","guest_id") WHERE type = 'rsvp';--> statement-breakpoint
CREATE INDEX "guests_invitation_idx" ON "guests" USING btree ("invitation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "invitations_agency_slug_uq" ON "invitations" USING btree ("agency_id","slug");--> statement-breakpoint
CREATE INDEX "invitations_couple_idx" ON "invitations" USING btree ("couple_id");