import type { AgencyContact } from "@wedding/core";

export interface ContactLink {
  key: keyof AgencyContact;
  label: string;
  text: string;
  href: string;
}

/** Số gọn để đưa vào đường dẫn: +84 981 234 567 thành 0981234567. */
const digits = (phone: string) => phone.replace(/\D/g, "").replace(/^84/, "0");

export const callHref = (phone: string): string => `tel:${digits(phone)}`;
export const zaloHref = (phone: string): string => `https://zalo.me/${digits(phone)}`;

/** Các cách liên hệ studio đã điền, theo thứ tự hiện trên website. */
export function contactLinks(c: AgencyContact): ContactLink[] {
  const all: ContactLink[] = [
    { key: "phone", label: "Gọi", text: c.phone, href: callHref(c.phone) },
    { key: "zalo", label: "Zalo", text: c.zalo, href: zaloHref(c.zalo) },
    { key: "facebook", label: "Facebook", text: c.facebook.replace(/^https:\/\/(www\.|m\.)?/, "").replace(/\/$/, ""), href: c.facebook },
    { key: "address", label: "Địa chỉ", text: c.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}` },
  ];
  return all.filter((l) => c[l.key]);
}
