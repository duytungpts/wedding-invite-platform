import { z } from "zod";

// Hợp đồng JSON config của một thiệp — dùng ở mép (API parse, admin form, seed) và làm type cho renderer.
// Zod CHỈ nằm trong shared-kernel theo boundary rule của packages/core.

const MediaUrlSchema = z
  .string()
  .min(1)
  .refine(
    (s) => /^https?:\/\//.test(s) || s.startsWith("/media/"),
    "URL ảnh phải bắt đầu bằng http(s):// hoặc /media/",
  );

export const SectionSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("hero"),
    title: z.string(),
    subtitle: z.string(),
    coverImage: MediaUrlSchema,
  }),
  z.object({
    kind: z.literal("couple-info"),
    brideName: z.string(),
    groomName: z.string(),
    groomParents: z.string().optional(),
    brideParents: z.string().optional(),
    intro: z.string(),
  }),
  z.object({
    kind: z.literal("countdown"),
    heading: z.string().min(1),
  }),
  z.object({
    kind: z.literal("events"),
    heading: z.string(),
  }),
  z.object({
    kind: z.literal("story"),
    heading: z.string(),
    paragraphs: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    kind: z.literal("gallery"),
    images: z.array(MediaUrlSchema).min(1),
  }),
  z.object({
    kind: z.literal("gift-qr"),
    heading: z.string().min(1),
    bankName: z.string().min(1),
    accountNumber: z.string().min(1),
    accountHolder: z.string().min(1),
    qrImageUrl: MediaUrlSchema.optional(),
    note: z.string().optional(),
  }),
  z.object({
    kind: z.literal("wishes"),
    heading: z.string(),
  }),
  z.object({
    kind: z.literal("rsvp"),
    heading: z.string(),
  }),
]);

export const InvitationConfigSchema = z.object({
  theme: z.object({
    primary: z.string(),
    secondary: z.string(),
    fontTitle: z.string(),
    fontBody: z.string(),
  }),
  musicKey: z.string().nullable(),
  sections: z.array(SectionSchema).min(1),
});

export type InvitationSection = z.infer<typeof SectionSchema>;
export type InvitationConfig = z.infer<typeof InvitationConfigSchema>;

export function parseInvitationConfig(raw: unknown): InvitationConfig {
  return InvitationConfigSchema.parse(raw);
}
