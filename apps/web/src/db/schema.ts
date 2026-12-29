import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// 10 bảng của instance (design doc mục 7). Mọi bảng có agency_id để merge multi-tenant sau này.
// Ngày lịch (YYYY-MM-DD) lưu text ISO; thời điểm hệ thống lưu timestamptz (UTC).

export const agencyProfile = pgTable("agency_profile", {
  agencyId: text("agency_id").primaryKey(),
  name: text("name").notNull(),
  logoKey: text("logo_key"),
  brandPrimary: text("brand_primary").notNull(),
  brandSecondary: text("brand_secondary").notNull(),
  enabledTemplates: text("enabled_templates").array().notNull().default(sql`'{}'::text[]`),
  domain: text("domain"),
});

export const adminUsers = pgTable(
  "admin_users",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("admin_users_agency_email_uq").on(t.agencyId, t.email)],
);

export const couples = pgTable("couples", {
  id: text("id").primaryKey(),
  agencyId: text("agency_id").notNull(),
  brideName: text("bride_name").notNull(),
  groomName: text("groom_name").notNull(),
  weddingDate: text("wedding_date").notNull(),
  contact: text("contact"),
  events: jsonb("events").notNull().default(sql`'[]'::jsonb`),
});

export const invitations = pgTable(
  "invitations",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    coupleId: text("couple_id").notNull(),
    slug: text("slug").notNull(),
    templateId: text("template_id").notNull(),
    config: jsonb("config").notNull(),
    status: text("status").notNull().default("draft"),
    showcase: boolean("showcase").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("invitations_agency_slug_uq").on(t.agencyId, t.slug),
    index("invitations_couple_idx").on(t.coupleId),
  ],
);

export const guests = pgTable(
  "guests",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    invitationId: text("invitation_id").notNull(),
    displayName: text("display_name").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    linkTokenHash: text("link_token_hash"),
    firstOpenedAt: timestamp("first_opened_at", { withTimezone: true, mode: "date" }),
  },
  (t) => [index("guests_invitation_idx").on(t.invitationId)],
);

export const guestResponses = pgTable(
  "guest_responses",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    invitationId: text("invitation_id").notNull(),
    guestId: text("guest_id"),
    type: text("type").notNull(),
    attending: boolean("attending"),
    partySize: integer("party_size").notNull().default(0),
    senderName: text("sender_name").notNull(),
    message: text("message").notNull().default(""),
    approved: boolean("approved").notNull().default(false),
    ipHash: text("ip_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  },
  (t) => [
    index("guest_responses_invitation_idx").on(t.invitationId, t.createdAt),
    uniqueIndex("guest_responses_guest_rsvp_uq").on(t.invitationId, t.guestId).where(sql`type = 'rsvp'`),
  ],
);

export const viewEvents = pgTable(
  "view_events",
  {
    agencyId: text("agency_id").notNull(),
    invitationId: text("invitation_id").notNull(),
    day: text("day").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.agencyId, t.invitationId, t.day] })],
);

export const invitationSummary = pgTable("invitation_summary", {
  invitationId: text("invitation_id").primaryKey(),
  agencyId: text("agency_id").notNull(),
  rsvpYes: integer("rsvp_yes").notNull().default(0),
  rsvpNo: integer("rsvp_no").notNull().default(0),
  wishes: integer("wishes").notNull().default(0),
});

export const sitePages = pgTable(
  "site_pages",
  {
    agencyId: text("agency_id").notNull(),
    pageKey: text("page_key").notNull(),
    content: jsonb("content").notNull(),
  },
  (t) => [primaryKey({ columns: [t.agencyId, t.pageKey] })],
);

export const licenses = pgTable("licenses", {
  agencyId: text("agency_id").primaryKey(),
  key: text("key").notNull(),
  plan: text("plan").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }),
  status: text("status").notNull().default("active"),
});

export const contactLeads = pgTable(
  "contact_leads",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    message: text("message").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("contact_leads_created_idx").on(t.createdAt)],
);
