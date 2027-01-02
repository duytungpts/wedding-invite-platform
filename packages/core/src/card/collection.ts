import type { HeadingFont } from "../shared-kernel/content.schema";
import type { SectionSetup } from "./sections";

// Hồ sơ của mười mẫu dựng theo phần. Thiết kế: docs/superpowers/plans/2027-01-01-muoi-mau-cao-cap.md.

export interface Theme {
  bg: string;
  surface: string;
  /** Chỉ dùng cho hình trang trí và nét kẻ: nhiều mẫu có màu này quá nhạt để làm chữ. */
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  /** Nền nút và chữ nhấn, đủ đậm để đọc trên nền sáng lẫn khi chữ trắng nằm trên. */
  strong: string;
  /** Mẫu nền tối. */
  dark?: true;
}

export interface Design {
  theme: Theme;
  font: HeadingFont;
  sections: readonly SectionSetup[];
}

export const COLLECTION = {
  "eternal-champagne": {
    theme: { bg: "#faf7f2", surface: "#ede3d5", primary: "#c4a575", secondary: "#806548", accent: "#c4a575", text: "#352c25", strong: "#806548" },
    font: "noto-serif",
    sections: [
      ["hero", "portrait"], ["invite", "formal"], ["couple", "pair"], ["day", "line"], ["schedule", "cards"], ["place", "framed"],
      ["story", "line"], ["gallery", "grid"], ["rsvp", "luxury"], ["gift", "framed"], ["wishes", "lines"], ["thanks", "sign"],
    ],
  },
  "seoul-in-love": {
    theme: { bg: "#fffdf8", surface: "#f1e7dd", primary: "#dcc4b7", secondary: "#ad9385", accent: "#dcc4b7", text: "#554943", strong: "#7d6255" },
    font: "josefin",
    sections: [
      ["hero", "split"], ["invite", "letter"], ["story", "blocks"], ["couple", "offset"], ["gallery", "organic"], ["day", "calendar"],
      ["schedule", "minimal"], ["place", "plain"], ["rsvp", "minimal"], ["wishes", "lines"], ["gift", "plain"], ["thanks", "photo"],
    ],
  },
  "wedding-editorial": {
    theme: { bg: "#f8f7f4", surface: "#e8e5df", primary: "#242424", secondary: "#77736e", accent: "#a18a70", text: "#242424", strong: "#242424" },
    font: "noto-serif",
    sections: [
      ["hero", "magazine"], ["couple", "offset"], ["invite", "columns"], ["gallery", "editorial"], ["story", "blocks"], ["day", "big"],
      ["schedule", "itinerary"], ["place", "plain"], ["wishes", "lines"], ["rsvp", "editorial"], ["gift", "plain"], ["thanks", "photo"],
    ],
  },
  "hy-su": {
    theme: { bg: "#fff3d6", surface: "#f4e3ba", primary: "#a61d29", secondary: "#650d19", accent: "#c69b45", text: "#4a1219", strong: "#a61d29" },
    font: "yeseva",
    sections: [
      ["hero", "ornament"], ["invite", "family"], ["schedule", "ceremony"], ["day", "calendar"], ["place", "framed"], ["couple", "pair"],
      ["gallery", "grid"], ["story", "line"], ["rsvp", "traditional"], ["gift", "framed"], ["wishes", "notes"], ["thanks", "sign"],
    ],
  },
  "secret-garden": {
    theme: { bg: "#f8f7ef", surface: "#dde3d0", primary: "#657b58", secondary: "#344d39", accent: "#a4b092", text: "#2c3d30", strong: "#344d39" },
    font: "fraunces",
    sections: [
      ["hero", "arch"], ["invite", "framed"], ["couple", "medallion"], ["story", "alternate"], ["day", "line"], ["gallery", "masonry"],
      ["schedule", "cards"], ["place", "framed"], ["rsvp", "botanical"], ["wishes", "notes"], ["gift", "plain"], ["thanks", "sign"],
    ],
  },
  "la-vie-en-rose": {
    theme: { bg: "#fff8f5", surface: "#f4e4e4", primary: "#c58f99", secondary: "#986773", accent: "#e3b9bd", text: "#59434a", strong: "#8f5d6a" },
    font: "imperial",
    sections: [
      ["hero", "wreath"], ["invite", "framed"], ["couple", "medallion"], ["gallery", "organic"], ["story", "alternate"], ["day", "line"],
      ["schedule", "timeline"], ["place", "plain"], ["wishes", "notes"], ["rsvp", "botanical"], ["gift", "plain"], ["thanks", "photo"],
    ],
  },
  "little-film": {
    theme: { bg: "#171717", surface: "#262626", primary: "#e5d6be", secondary: "#a18e78", accent: "#e5d6be", text: "#f8f5ef", strong: "#5c4d3c", dark: true },
    font: "josefin",
    sections: [
      ["hero", "film"], ["story", "chapters"], ["couple", "offset"], ["invite", "formal"], ["gallery", "film"], ["day", "big"],
      ["schedule", "timeline"], ["place", "plain"], ["rsvp", "film"], ["gift", "plain"], ["wishes", "lines"], ["thanks", "credits"],
    ],
  },
  "love-gazette": {
    theme: { bg: "#f3e9d7", surface: "#e7d9c0", primary: "#57483a", secondary: "#8b7359", accent: "#a34f3d", text: "#3f342a", strong: "#57483a" },
    font: "fraunces",
    sections: [
      ["hero", "newspaper"], ["invite", "announcement"], ["story", "polaroid"], ["couple", "pair"], ["schedule", "postcard"], ["day", "calendar"],
      ["place", "plain"], ["gallery", "polaroid"], ["wishes", "notes"], ["rsvp", "postcard"], ["gift", "framed"], ["thanks", "sign"],
    ],
  },
  "mediterranean-summer": {
    theme: { bg: "#faf4e8", surface: "#f0dfc7", primary: "#b96d4d", secondary: "#747a52", accent: "#d5a85e", text: "#4b3428", strong: "#9c5638" },
    font: "yeseva",
    sections: [
      ["hero", "gate"], ["invite", "formal"], ["day", "big"], ["couple", "pair"], ["place", "framed"], ["schedule", "itinerary"],
      ["gallery", "sequence"], ["story", "minimal"], ["rsvp", "minimal"], ["wishes", "lines"], ["gift", "plain"], ["thanks", "photo"],
    ],
  },
  "white-symphony": {
    theme: { bg: "#ffffff", surface: "#f5f4f1", primary: "#292929", secondary: "#777777", accent: "#c8bdaa", text: "#292929", strong: "#292929" },
    font: "be-vietnam",
    sections: [
      ["hero", "minimal"], ["invite", "columns"], ["day", "big"], ["gallery", "grid"], ["couple", "offset"], ["story", "minimal"],
      ["schedule", "minimal"], ["place", "plain"], ["rsvp", "editorial"], ["wishes", "lines"], ["gift", "plain"], ["thanks", "sign"],
    ],
  },
} as const satisfies Record<string, Design>;
