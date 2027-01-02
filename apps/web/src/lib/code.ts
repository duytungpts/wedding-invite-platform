import { randomInt } from "node:crypto";

// Bỏ các ký tự dễ nhầm: i, l, o, 0, 1
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export const randomCode = (length: number): string => Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
