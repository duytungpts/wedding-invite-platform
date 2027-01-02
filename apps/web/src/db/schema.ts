import { sql } from "drizzle-orm";
import type { AgencyContact } from "@wedding/core";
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
import type { Entitlements, InvitationContent, LicenseStatus, MediaVariant, PublishedCard, Tones } from "@wedding/core";

// Các bảng của một site đại lý (docs/KIEN-TRUC-HE-THONG.md mục 5). Mọi bảng có agency_id để merge multi-tenant sau này.
// Ngày lịch (YYYY-MM-DD) lưu text ISO; thời điểm hệ thống lưu timestamptz (UTC).

export const agencyProfile = pgTable("agency_profile", {
  agencyId: text("agency_id").primaryKey(),
  name: text("name").notNull(),
  logoKey: text("logo_key"),
  brandPrimary: text("brand_primary").notNull(),
  brandSecondary: text("brand_secondary").notNull(),
  hiddenTemplates: text("hidden_templates").array().notNull().default(sql`'{}'::text[]`),
  domain: text("domain"),
  contact: jsonb("contact").$type<Partial<AgencyContact>>().notNull().default({}),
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

export const invitations = pgTable(
  "invitations",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    slug: text("slug").notNull(),
    templateKey: text("template_id").notNull(),
    weddingDate: text("wedding_date").notNull(),
    draft: jsonb("draft").$type<InvitationContent>().notNull(),
    revision: integer("revision").notNull().default(1),
    published: jsonb("published").$type<PublishedCard>(),
    showcase: boolean("showcase").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
    /** Không đổi khi cập nhật lại, để báo cáo tháng cũ giữ nguyên. */
    firstPublishedAt: timestamp("first_published_at", { withTimezone: true, mode: "date" }),
    reviewToken: text("review_token"),
    reviewExpiresAt: timestamp("review_expires_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("invitations_agency_slug_uq").on(t.agencyId, t.slug),
    uniqueIndex("invitations_review_token_uq").on(t.reviewToken),
  ],
);

export const guests = pgTable(
  "guests",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    invitationId: text("invitation_id").notNull(),
    displayName: text("display_name").notNull(),
    linkKey: text("link_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    firstOpenedAt: timestamp("first_opened_at", { withTimezone: true, mode: "date" }),
  },
  (t) => [uniqueIndex("guests_invitation_key_uq").on(t.invitationId, t.linkKey)],
);

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    invitationId: text("invitation_id").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    bytes: integer("bytes").notNull(),
    variants: jsonb("variants").$type<MediaVariant[]>().notNull(),
    palette: jsonb("palette").$type<Tones>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull(),
  },
  (t) => [index("media_assets_invitation_idx").on(t.invitationId)],
);

/** Quyền dùng lấy được gần nhất từ dịch vụ trung tâm, để site chạy tiếp khi mất kết nối. */
export const entitlementSnapshot = pgTable("entitlement_snapshot", {
  agencyId: text("agency_id").primaryKey(),
  status: text("status").$type<LicenseStatus>().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }),
  verifiedAt: timestamp("verified_at", { withTimezone: true, mode: "date" }).notNull(),
  plan: text("plan"),
  quotaGb: integer("quota_gb"),
  templates: text("templates").array().notNull().default(sql`'{}'::text[]`),
  owned: jsonb("owned").$type<Entitlements["owned"]>().notNull().default({}),
});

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

export const contactLeads = pgTable(
  "contact_leads",
  {
    id: text("id").primaryKey(),
    agencyId: text("agency_id").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    message: text("message").notNull().default(""),
    templateId: text("template_id"),
    sourceInvitationId: text("source_invitation_id"),
    consentText: text("consent_text"),
    consentAt: timestamp("consent_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("contact_leads_created_idx").on(t.createdAt)],
);
